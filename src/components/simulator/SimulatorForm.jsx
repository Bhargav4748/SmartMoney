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


function SimulatorForm({
  investment,
  setInvestment,

  investmentType,
  handleInvestmentTypeChange,

  selectedBank,
  handleBankChange,

  years,
  handleYearsChange,

  rate,
  rateDetails,

  currentInvestment,

  handleCalculate
}) {

  return (
    <div className="simulator-form">

      {/* =========================
          INVESTMENT TYPE
      ========================= */}

      <div className="input-group">

        <label>
          Investment Type
        </label>

        <select
          value={investmentType}
          onChange={
            handleInvestmentTypeChange
          }
        >

          <option value="Fixed Deposit">
            Fixed Deposit
          </option>

          <option value="Recurring Deposit">
            Recurring Deposit
          </option>

          <option value="Mutual Funds">
            Mutual Funds
          </option>

          <option value="Stocks">
            Stocks
          </option>

          <option value="Gold">
            Gold
          </option>

          <option value="Savings Account">
            Savings Account
          </option>

        </select>

      </div>


      {/* =========================
          BANK
      ========================= */}

      {(
        investmentType === "Fixed Deposit" ||
        investmentType === "Recurring Deposit" ||
        investmentType === "Savings Account"
      ) && (

        <div className="input-group">

          <label>
            Bank
          </label>

          <select
            value={selectedBank}
            onChange={handleBankChange}
          >

            <option value="SBI">
              SBI
            </option>

            <option value="HDFC Bank">
              HDFC Bank
            </option>

            <option value="ICICI Bank">
              ICICI Bank
            </option>

            <option value="Axis Bank">
              Axis Bank
            </option>

          </select>

        </div>

      )}


      {/* =========================
          INVESTMENT AMOUNT
      ========================= */}

      <div className="input-group">

        <label>
          {investmentType ===
          "Recurring Deposit"
            ? "Monthly Investment"
            : "Investment Amount"}
        </label>

        <input
          type="number"
          min="0"
          placeholder="Enter amount"
          value={investment}
          onChange={(e) =>
            setInvestment(e.target.value)
          }
        />

      </div>


      {/* =========================
          TIME + RATE
      ========================= */}

      <div className="form-row">

        {/* TIME PERIOD */}

        <div className="input-group">

          <label>
            Time Period
          </label>

          <select
            value={years}
            onChange={handleYearsChange}
          >

            <option value="1">
              1 Year
            </option>

            <option value="2">
              2 Years
            </option>

            <option value="3">
              3 Years
            </option>

            <option value="5">
              5 Years
            </option>

          </select>

        </div>


        {/* RATE */}

        <div className="input-group">

          <label>
            {(
              investmentType ===
                "Mutual Funds" ||
              investmentType === "Stocks" ||
              investmentType === "Gold"
            )
              ? "Illustrative Return (%)"
              : "Interest Rate (%)"}
          </label>

          <input
            type="number"
            value={rate}
            readOnly
          />

          {rateDetails && (
            <span className="rate-status">
              {rateDetails.source
                ? `Source: ${rateDetails.source}`
                : ""}
              {rateDetails.lastUpdated
                ? ` • Last updated: ${rateDetails.lastUpdated}`
                : ""}
            </span>
          )}

        </div>

      </div>


      {/* =========================
          RISK LEVEL
      ========================= */}

      <div className="risk-box">

        <div className="risk-box-header">

          <span className="risk-label">
            Risk Level
          </span>

          <span
            className={`risk-value ${getRiskClass(
              currentInvestment?.risk
            )}`}
          >
            {currentInvestment?.risk || "—"}
          </span>

        </div>


        <p className="risk-description">

          {currentInvestment?.risk ===
            "Low" &&
            "Generally lower risk, but returns and conditions depend on the product and provider."}

          {currentInvestment?.risk ===
            "Moderate" &&
            "Moderate risk with returns that can fluctuate depending on market conditions."}

          {currentInvestment?.risk ===
            "Moderate to High" &&
            "Returns can fluctuate significantly depending on the underlying investments."}

          {currentInvestment?.risk ===
            "High" &&
            "Higher volatility means the value can rise or fall significantly."}

        </p>

      </div>


      {/* =========================
          CALCULATE
      ========================= */}

      <button
        className="primary-btn calculate-btn"
        onClick={handleCalculate}
      >
        Calculate
      </button>

    </div>
  );
}

export default SimulatorForm;