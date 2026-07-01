import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import Sidebar from './components/Sidebar';
import Portfolio from './components/Portfolio';
import Login from './components/Login';
import Admin from './components/Admin';

export default function App() {
  return (
    <ThemeProvider>
      <div className="min-h-screen bg-transparent">
        <Router>
          <Routes>
            <Route path="/" element={<><Sidebar /><Portfolio /></>} />
            <Route path="/login" element={<Login />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </Router>
      </div>
    </ThemeProvider>
  );
}
