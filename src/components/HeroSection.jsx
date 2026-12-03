function HeroSection() {
  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="hero-section" id="dashboard">
      <div className="hero-content">
        <p className="eyebrow">YOUR MONEY. YOUR FUTURE.</p>

        <h1>
          Make smarter decisions
          <br />
          with your <span>money.</span>
        </h1>

        <p className="hero-description">
          SmartMoney helps you understand your money, build a plan around your
          situation and turn that plan into measurable financial goals.
        </p>

        <div className="hero-buttons">
          <button
            className="primary-btn"
            onClick={() => scrollToSection("planner")}
          >
            Build My Plan →
          </button>

          <button
            className="secondary-btn"
            onClick={() => scrollToSection("investments")}
          >
            Explore Investments
          </button>
        </div>

        <div className="hero-trust-row">
          <span><i>✓</i> Plan around your income</span>
          <span><i>✓</i> Choose your risk comfort</span>
          <span><i>✓</i> Track the goal you create</span>
        </div>
      </div>

      <div className="money-card">
        <div className="card-header">
          <span>SmartMoney Dashboard</span>
          <span className="status">● Planning view</span>
        </div>

        <div className="dashboard-card-heading">
          <div>
            <p>Your financial snapshot</p>
            <h2>₹50,000</h2>
          </div>
          <div className="dashboard-card-icon">₹</div>
        </div>

        <div className="stats">
          <div>
            <span>Monthly surplus</span>
            <strong>₹30,000</strong>
          </div>
          <div>
            <span>Planned</span>
            <strong>₹15,000</strong>
          </div>
        </div>

        <div className="dashboard-plan-preview">
          <div className="dashboard-plan-icon">🎯</div>
          <div>
            <span>ACTIVE PLAN</span>
            <strong>Long-Term Wealth</strong>
            <small>10 year horizon · Low risk</small>
          </div>
        </div>

        <div className="growth">
          <span>SmartMoney workspace</span>
          <strong>Plan → Goal</strong>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
