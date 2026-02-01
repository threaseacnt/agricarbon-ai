# 🌱 AgriCarbon AI - Scope 3 Emissions Platform

AI-powered platform for visualizing and managing Scope 3 Category 1 emissions for agricultural enterprises.

![Python](https://img.shields.io/badge/Python-3.9+-blue.svg)
![Flask](https://img.shields.io/badge/Flask-2.0+-green.svg)
![License](https://img.shields.io/badge/License-MIT-yellow.svg)

## 🎯 Features

- **📊 Interactive Dashboard** - Real-time emission trends with AI predictions
- **🤖 AI Chatbot** - Context-aware assistant for emission insights
- **👥 Supplier Management** - Track and score supplier sustainability
- **🧮 Carbon Calculator** - Calculate emissions using GHG Protocol factors
- **⚙️ Customizable Settings** - Configure targets, notifications, and themes
- **📤 Data Export** - CSV and JSON export for compliance reporting

## 🏗️ Tech Stack

### Frontend
- HTML5, CSS3 (Custom Properties, Glassmorphism)
- Vanilla JavaScript
- Chart.js for data visualization

### Backend
- Python Flask
- SQLAlchemy ORM
- SQLite Database
- Flask-CORS

## 🚀 Quick Start

### Prerequisites
- Python 3.9+
- pip

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/agricarbon-ai.git
cd agricarbon-ai

# Install dependencies
cd backend
pip install -r requirements.txt

# Run the server
python app.py
```

### Access the Application
- Frontend: Open `index.html` in browser
- API: `http://localhost:5000`

## 📁 Project Structure

```
scope3_emissions_platform/
├── index.html              # Main dashboard
├── settings.html           # Settings page
├── supplier-detail.html    # Supplier profile page
├── styles.css              # Main stylesheet
├── pages.css               # Additional page styles
├── app.js                  # Main JavaScript
├── settings.js             # Settings page logic
├── supplier-detail.js      # Supplier page logic
├── backend/
│   ├── app.py              # Flask application
│   └── requirements.txt    # Python dependencies
└── README.md
```

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/summary` | Dashboard statistics |
| GET | `/api/suppliers` | List all suppliers |
| GET | `/api/suppliers/<id>` | Get supplier details |
| POST | `/api/suppliers` | Create new supplier |
| PUT | `/api/suppliers/<id>` | Update supplier |
| DELETE | `/api/suppliers/<id>` | Delete supplier |
| GET | `/api/emissions` | List emission records |
| POST | `/api/emissions` | Add emission record |
| POST | `/api/chat` | AI chatbot conversation |
| POST | `/api/calculate` | Calculate emissions |
| GET | `/api/export/suppliers/csv` | Export to CSV |
| GET | `/api/export/report/json` | Export full report |

## 📸 Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### AI Chatbot
![Chatbot](screenshots/chatbot.png)

### Supplier Detail
![Supplier](screenshots/supplier-detail.png)

## 🧪 Emission Factors

Based on GHG Protocol guidelines:

| Category | Product | Factor (kgCO₂e/kg) |
|----------|---------|-------------------|
| Fertilizers | Nitrogen | 4.8 |
| Fertilizers | Urea | 5.2 |
| Fertilizers | Organic | 0.3 |
| Feed | Soy Meal | 0.89 |
| Seeds | Wheat | 0.28 |

## 🎯 Future Enhancements

- [ ] User authentication (JWT)
- [ ] Multi-tenant support
- [ ] Real ML model integration
- [ ] PDF report generation
- [ ] Mobile responsive improvements
- [ ] WebSocket for real-time updates

## 📄 License

MIT License - feel free to use this project for learning and development.

## 👨‍💻 Author

Built with ❤️ for sustainable agriculture

---

*This project demonstrates full-stack development skills using Python Flask and modern JavaScript.*
