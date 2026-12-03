function getRiskClass(risk) {
  if (risk === "Low") {
    return "risk-low";
  }

  if (risk === "Moderate") {
    return "risk-moderate";
  }

  if (risk === "Moderate to High") {
    return "risk-moderate-high";
  }

  if (risk === "High") {
    return "risk-high";
  }

  return "";
}


function getRiskDescription(risk) {
  if (risk === "Low") {
    return "Generally lower risk, but returns and conditions depend on the product and provider.";
  }

  if (risk === "Moderate") {
    return "Moderate risk with returns that can fluctuate depending on market conditions.";
  }

  if (risk === "Moderate to High") {
    return "Returns can fluctuate significantly depending on the underlying investments.";
  }

  if (risk === "High") {
    return "Higher volatility means the value can rise or fall significantly.";
  }

  return "Risk and returns depend on the investment.";
}


function RiskMessage({ risk }) {
  return (
    <div className="risk-box">

      <div className="risk-header">

        <div>
          <div className="risk-label">
            Risk Level
          </div>

          <div
            className={`risk-value ${getRiskClass(risk)}`}
          >
            {risk}
          </div>
        </div>

      </div>

      <p className="risk-description">
        {getRiskDescription(risk)}
      </p>

    </div>
  );
}

export default RiskMessage;