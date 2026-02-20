import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Toast from './components/Toast';
import Dashboard from './pages/Dashboard';
import Characters from './pages/Characters';
import Assets from './pages/Assets';
import Search from './pages/Search';
import KlingAPI from './pages/KlingAPI';

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar />
        <div className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/characters" element={<Characters />} />
            <Route path="/assets" element={<Assets />} />
            <Route path="/search" element={<Search />} />
            <Route path="/kling" element={<KlingAPI />} />
          </Routes>
        </div>
        <Toast />
      </div>
    </BrowserRouter>
  );
}
