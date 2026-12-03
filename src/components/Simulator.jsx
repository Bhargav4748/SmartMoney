import { useEffect, useState } from "react";
import { investmentDetails } from "../data/investments";
import { getRate, getRateDetails } from "../data/rates";
import { calculateInvestment as calculate } from "../utils/calculations";
import SimulatorForm from "./simulator/SimulatorForm";
import SimulatorResult from "./simulator/SimulatorResult";

function Simulator() {
  const [investment, setInvestment] = useState("");
  const [investmentType, setInvestmentType] = useState("Fixed Deposit");
  const [selectedBank, setSelectedBank] = useState("SBI");
  const [years, setYears] = useState("5");
  const [rate, setRate] = useState(getRate("Fixed Deposit", "SBI", 5));
  const [rateDetails, setRateDetails] = useState(getRateDetails("Fixed Deposit", "SBI", 5));
  const [result, setResult] = useState(null);
  const [isOpen, setIsOpen] = useState(false);

  const currentInvestment = investmentDetails[investmentType];

  useEffect(() => {
    const open = () => setIsOpen(true);
    window.addEventListener("smartmoney-open-simulator", open);
    return () => window.removeEventListener("smartmoney-open-simulator", open);
  }, []);

  useEffect(() => {
    setRate(getRate(investmentType, selectedBank, Number(years)));
    setRateDetails(getRateDetails(investmentType, selectedBank, Number(years)));
  }, [investmentType, selectedBank, years]);

  const handleInvestmentTypeChange = (e) => {
    setInvestmentType(e.target.value);
    setResult(null);
  };

  const handleBankChange = (e) => {
    setSelectedBank(e.target.value);
    setResult(null);
  };

  const handleYearsChange = (e) => {
    setYears(e.target.value);
    setResult(null);
  };

  const handleCalculate = () => {
    const calculated = calculate({
      investmentType,
      principal: investment,
      interestRate: rate,
      duration: years
    });
    setResult(calculated);
  };

  return (
    <>
      <button
        type="button"
        className="smartmoney-calculator-fab"
        onClick={() => setIsOpen(true)}
        aria-label="Open financial calculator"
        title="Financial Calculator"
      >
        <span className="calculator-fab-icon" aria-hidden="true">
          <span className="calculator-fab-screen" />
          <span className="calculator-fab-keys">
            <i /><i /><i /><i />
          </span>
        </span>
      </button>

      {isOpen && (
        <div className="smartmoney-calculator-overlay" role="dialog" aria-modal="true" aria-label="Financial Calculator">
          <button
            type="button"
            className="smartmoney-calculator-backdrop"
            aria-label="Close financial calculator"
            onClick={() => setIsOpen(false)}
          />

          <div className="smartmoney-calculator-modal">
            <div className="smartmoney-calculator-header">
              <div className="smartmoney-calculator-title">
                <div className="smartmoney-calculator-title-icon" aria-hidden="true">
                  <span className="calculator-fab-screen" />
                  <span className="calculator-fab-keys"><i /><i /><i /><i /></span>
                </div>
                <div>
                  <span>SMARTMONEY TOOL</span>
                  <h2>Financial Calculator</h2>
                  <p>Quickly estimate how a deposit or investment could grow.</p>
                </div>
              </div>
              <button
                type="button"
                className="smartmoney-calculator-close"
                onClick={() => setIsOpen(false)}
                aria-label="Close"
              >
                <span aria-hidden="true">×</span>
              </button>
            </div>

            <div className={`simulator-container ${result ? "simulator-has-result" : "simulator-form-only"}`}>
              <SimulatorForm
                investment={investment}
                setInvestment={setInvestment}
                investmentType={investmentType}
                handleInvestmentTypeChange={handleInvestmentTypeChange}
                selectedBank={selectedBank}
                handleBankChange={handleBankChange}
                years={years}
                handleYearsChange={handleYearsChange}
                rate={rate}
                rateDetails={rateDetails}
                currentInvestment={currentInvestment}
                handleCalculate={handleCalculate}
              />

              {result && (
                <SimulatorResult
                  result={result}
                  years={years}
                  investmentType={investmentType}
                  currentInvestment={currentInvestment}
                  rate={rate}
                />
              )}
            </div>

            <p className="smartmoney-calculator-note">
              Planning estimate only. Actual rates, returns and product conditions can vary.
            </p>
          </div>
        </div>
      )}
    </>
  );
}

export default Simulator;
