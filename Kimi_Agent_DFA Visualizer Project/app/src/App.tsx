import { HashRouter, Routes, Route } from 'react-router-dom';
import Layout from '@/components/Layout';
import HomePage from '@/pages/HomePage';
import SimulatorPage from '@/pages/SimulatorPage';
import ExamplesPage from '@/pages/ExamplesPage';
import LearnPage from '@/pages/LearnPage';

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/simulator" element={<SimulatorPage />} />
          <Route path="/examples" element={<ExamplesPage />} />
          <Route path="/learn" element={<LearnPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
