# SmartMoney

**A personal finance and investment planning application.**

SmartMoney helps users explore their finances, plan investments, calculate potential returns, and organize financial goals through a desktop-friendly interface.

## Features

- **Dashboard** – View your financial overview.
- **Financial Calculators** – Calculate and explore financial scenarios.
- **Investment Explorer** – Explore investment-related information.
- **Goal Planning** – Organize and plan financial goals.
- **Investment Planner** – Work with investment projections.
- **Offline Desktop Application** – Run SmartMoney locally on Windows.

## Technology Stack

- React 19
- Vite
- JavaScript
- Electron
- Capacitor (Android project)

## Installation

### Windows

1. Visit the [Releases](https://github.com/Bhargav4748/SmartMoney/releases) page.
2. Download `SmartMoney Setup.exe`.
3. Run the installer.
4. Follow the installation instructions.

## Development Setup

Requirements:

- Node.js
- npm

Clone the repository:

```bash
git clone https://github.com/Bhargav4748/SmartMoney.git
cd SmartMoney
npm install
```

Start the development server:

```bash
npm run dev
```

Build the web application:

```bash
npm run build
```

Launch the desktop application:

```bash
npm run desktop
```

Build the Windows installer:

```bash
npm run dist:win
```

The installer is generated in the `release` directory.

## Project Structure

```text
SmartMoney/
├── android/          # Android native project
├── build/            # Application icons
├── electron/         # Electron main process
├── public/           # Static assets
├── src/              # React application
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

## Privacy

SmartMoney is designed to run locally as a desktop application. Review the application's implementation and data-handling behavior before entering sensitive financial information.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.

---

**SmartMoney — Plan better. Invest smarter.**