import math
import re
from collections import Counter
from typing import Iterable


def _tokenize(text: str) -> list[str]:
    return re.findall(r"[a-z0-9]+", text.lower())


def retrieve_relevant_chunks(
    query: str,
    documents: Iterable[dict | tuple[str, str]],
    top_k: int = 6,
) -> list[dict]:
    """
    Source-linked deterministic TF-IDF / cosine similarity retriever over startup documents.
    Supports either structured document dicts:
      {"document_id": int | None, "filename": str, "structured_chunks": list[dict], "extracted_text": str}
    or legacy (source_name, full_text) tuples.
    Preserves document_id, filename, location_label (Page/Slide/Sheet/Lines), and chunk_index.
    """
    from app.services.document_processor import chunk_text

    corpus: list[dict] = []
    df: Counter = Counter()

    for doc in documents:
        if isinstance(doc, tuple):
            source_name, full_text = doc
            doc_id = None
            chunks_meta = [
                {"chunk_index": i, "location_label": f"Chunk {i + 1}", "text": c}
                for i, c in enumerate(chunk_text(full_text))
            ]
        else:
            doc_id = doc.get("document_id")
            source_name = doc.get("filename", "Unknown Document")
            structured = doc.get("structured_chunks") or []
            if structured:
                chunks_meta = structured
            else:
                chunks_meta = [
                    {"chunk_index": i, "location_label": f"Chunk {i + 1}", "text": c}
                    for i, c in enumerate(chunk_text(doc.get("extracted_text", "")))
                ]

        for chunk in chunks_meta:
            chunk_str = chunk.get("text", "")
            tokens = _tokenize(chunk_str)
            if not tokens:
                continue
            tf = Counter(tokens)
            corpus.append(
                {
                    "document_id": doc_id,
                    "source_name": source_name,
                    "location_label": chunk.get("location_label", "Document"),
                    "chunk_index": chunk.get("chunk_index", 0),
                    "text": chunk_str,
                    "tf": tf,
                }
            )
            for tok in tf.keys():
                df[tok] += 1

    if not corpus:
        return []

    n_docs = len(corpus)
    q_tokens = _tokenize(query)
    q_tf = Counter(q_tokens)

    scored: list[dict] = []
    for entry in corpus:
        tf = entry["tf"]
        score = 0.0
        norm_d = 0.0
        for tok, count in tf.items():
            idf = math.log((1 + n_docs) / (1 + df[tok])) + 1.0
            w_d = count * idf
            norm_d += w_d * w_d
            if tok in q_tf:
                w_q = q_tf[tok] * idf
                score += w_d * w_q
        if score > 0 and norm_d > 0:
            scored.append(
                {
                    "document_id": entry["document_id"],
                    "source_name": entry["source_name"],
                    "location_label": entry["location_label"],
                    "chunk_index": entry["chunk_index"],
                    "excerpt": entry["text"][:500],
                    "full_text": entry["text"],
                    "score": round(score / math.sqrt(norm_d), 4),
                }
            )

    scored.sort(key=lambda x: x["score"], reverse=True)
    return scored[:top_k]
