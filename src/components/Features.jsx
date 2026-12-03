function Features() {
  const features = [
    {
      icon: "🧭",
      label: "01",
      title: "Plan",
      text: "Turn your income, expenses, target and timeline into a practical path toward a goal."
    },
    {
      icon: "🧮",
      label: "02",
      title: "Simulate",
      text: "Test deposits, contributions and growth scenarios before you commit real money."
    },
    {
      icon: "📊",
      label: "03",
      title: "Explore",
      text: "Compare investment types, risk levels and time horizons in one place."
    },
    {
      icon: "🎯",
      label: "04",
      title: "Track",
      text: "Carry your plan into Financial Goals and keep your target, contributions and progress together."
    }
  ];

  return (
    <section className="features" id="smart-finance">
      <div className="section-heading">
        <p className="eyebrow">SMART FINANCE</p>
        <h2>Understand your money before you invest it.</h2>
        <p className="features-description">
          SmartMoney brings planning, simulation, investment exploration and
          goal tracking into one focused financial workspace.
        </p>
      </div>

      <div className="feature-grid">
        {features.map((feature) => (
          <article className="feature-card" key={feature.title}>
            <div className="feature-card-top">
              <div className="feature-icon">{feature.icon}</div>
              <span className="feature-number">{feature.label}</span>
            </div>

            <h3>{feature.title}</h3>
            <p>{feature.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default Features;
