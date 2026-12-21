import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import Layout from './components/Layout';
import Homepage from './pages/Homepage';
import SectionPage from './pages/SectionPage';

/** 兼容 /linear-algebra/chapter/1/2 形式 → 规范路径 /linear-algebra/1-2 */
function ChapterRedirect() {
  const { chapter, section } = useParams();
  return <Navigate to={`/${chapter}-${section}`} replace />;
}

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/chapter/:chapter/:section" element={<ChapterRedirect />} />
        <Route path="/:sectionId" element={<SectionPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
