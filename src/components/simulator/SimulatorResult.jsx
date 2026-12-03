import SmartInsight from "./SmartInsight";

function SimulatorResult({
  result,
  years,
  investmentType,
  currentInvestment,
  rate
}) {
  if (!result) {
    return null;
  }

  return (
    <div className="simulator-result-wrapper">

      <SmartInsight
        result={result}
        years={years}
        investmentType={investmentType}
        currentInvestment={currentInvestment}
        rate={rate}
      />

    </div>
  );
}

export default SimulatorResult;