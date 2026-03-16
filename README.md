# AgroNexus

AgroNexus is an intelligent farming advisory system that uses AI to recommend crops and provide market/cultivation insights.

## Prerequisites
- **Python 3.10+**
- **Node.js 18+**
- **MongoDB** (Atlas or Local)

## Setup and Installation

### 1. Clone the repository
```bash
git clone https://github.com/ninadsuryawanshi/AgroNexus.git
cd AgroNexus
```

### 2. Backend Setup
```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

pip install -r requirements.txt
```

#### Environment Variables
Create a file named `.env` in the `backend/` folder and add:
```env
GROQ_API_KEY=your_key_here
GEMINI_API_KEY=your_key_here
MONGODB_URI=your_mongodb_connection_string
SECRET_KEY=your_jwt_secret_key
```

#### Run Backend
```bash
uvicorn main:app --reload
```

### 3. Frontend Setup
Open a new terminal at the project root:
```bash
cd frontend
npm install
npm run dev
```

The application will be available at `http://localhost:5173`.
