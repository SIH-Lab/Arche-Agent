from typing import Any


def simulate_pricing_and_unit_economics(
    scenario_type: str,
    current_price: float,
    proposed_price: float,
    monthly_customers: int,
    conversion_change_pct: float,
    variable_cost_per_unit: float,
    fixed_monthly_cost: float,
) -> dict[str, Any]:
    """
    Deterministic Python calculation for Decision Simulator.
    Never uses an LLM to invent financial numbers.
    """
    current_revenue = round(current_price * monthly_customers, 2)
    current_variable_cost = round(variable_cost_per_unit * monthly_customers, 2)
    current_gross_profit = round(current_revenue - current_variable_cost, 2)
    current_net_profit = round(current_gross_profit - fixed_monthly_cost, 2)
    current_margin_pct = (
        round((current_net_profit / current_revenue) * 100, 2) if current_revenue > 0 else 0.0
    )

    projected_customers = max(0, round(monthly_customers * (1.0 + conversion_change_pct / 100.0)))
    projected_revenue = round(proposed_price * projected_customers, 2)
    projected_variable_cost = round(variable_cost_per_unit * projected_customers, 2)
    projected_gross_profit = round(projected_revenue - projected_variable_cost, 2)
    projected_net_profit = round(projected_gross_profit - fixed_monthly_cost, 2)
    projected_margin_pct = (
        round((projected_net_profit / projected_revenue) * 100, 2) if projected_revenue > 0 else 0.0
    )

    unit_contribution_current = round(current_price - variable_cost_per_unit, 2)
    unit_contribution_proposed = round(proposed_price - variable_cost_per_unit, 2)

    breakeven_units_current = (
        round(fixed_monthly_cost / unit_contribution_current, 1)
        if unit_contribution_current > 0
        else None
    )
    breakeven_units_proposed = (
        round(fixed_monthly_cost / unit_contribution_proposed, 1)
        if unit_contribution_proposed > 0
        else None
    )

    net_profit_delta = round(projected_net_profit - current_net_profit, 2)

    methodology = (
        "Deterministic unit-economics model: "
        "Revenue = Price × Customers; "
        "Gross Profit = Revenue - (Variable Cost per Unit × Customers); "
        "Net Monthly Profit = Gross Profit - Fixed Monthly Cost; "
        "Break-even Units = Fixed Monthly Cost / (Price - Variable Cost per Unit)."
    )

    risks = []
    if unit_contribution_proposed <= 0:
        risks.append("CRITICAL: Proposed price is at or below variable cost per unit (negative unit economics).")
    if conversion_change_pct < -20:
        risks.append("Significant customer volume drop assumed; validate price elasticity before changing price.")
    if projected_net_profit < 0:
        risks.append("Projected monthly net profit remains negative; requires higher volume or lower fixed costs.")
    if not risks:
        risks.append("Elasticity assumption (conversion change %) is an estimate and must be tested via an experiment.")

    return {
        "inputs_used": {
            "scenario_type": scenario_type,
            "current_price": current_price,
            "proposed_price": proposed_price,
            "monthly_customers": monthly_customers,
            "conversion_change_pct": conversion_change_pct,
            "variable_cost_per_unit": variable_cost_per_unit,
            "fixed_monthly_cost": fixed_monthly_cost,
        },
        "calculation_methodology": methodology,
        "estimated_outcome": {
            "current_customers": monthly_customers,
            "projected_customers": projected_customers,
            "current_monthly_revenue": current_revenue,
            "projected_monthly_revenue": projected_revenue,
            "current_net_profit": current_net_profit,
            "projected_net_profit": projected_net_profit,
            "net_profit_delta": net_profit_delta,
            "current_margin_pct": current_margin_pct,
            "projected_margin_pct": projected_margin_pct,
            "breakeven_units_current": breakeven_units_current,
            "breakeven_units_proposed": breakeven_units_proposed,
        },
        "risks": " ".join(risks),
        "missing_information": "Actual customer price elasticity, churn rate, and customer acquisition cost (CAC) are not yet empirically measured.",
        "limitations": "Scenario forecast only — deterministic calculation based on user-supplied inputs, not a guaranteed prediction.",
    }
