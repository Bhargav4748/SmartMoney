function Navbar() {
  const openCalculator = () => {
    window.dispatchEvent(new Event("smartmoney-open-simulator"));
  };

  return (
    <nav className="navbar">
      <div className="logo">
        <span className="logo-icon">₹</span>
        <span>SmartMoney</span>
      </div>

      <div className="nav-links">
        <a href="#dashboard">Dashboard</a>
        <button type="button" className="nav-tool-button" onClick={openCalculator}>
          Calculator
        </button>
        <a href="#investments">Investments</a>
        <a href="#goals">Goals</a>
      </div>
    </nav>
  );
}

export default Navbar;
