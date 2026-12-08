import { Routes, Route } from 'react-router-dom';
import { MapProvider } from './map/MapProvider.jsx';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Trail from './pages/Trail.jsx';
import StagesIndex from './pages/StagesIndex.jsx';
import Stage from './pages/Stage.jsx';
import Planner from './pages/Planner.jsx';
import Plan from './pages/Plan.jsx';
import Stays from './pages/Stays.jsx';
import StayPage from './pages/StayPage.jsx';
import Transport from './pages/Transport.jsx';
import Water from './pages/Water.jsx';
import Safety from './pages/Safety.jsx';
import Conditions from './pages/Conditions.jsx';
import Navigation from './pages/Navigation.jsx';
import Report from './pages/Report.jsx';
import Conduct from './pages/Conduct.jsx';
import { JournalIndex, JournalPost } from './pages/Journal.jsx';
import Association from './pages/Association.jsx';
import Faq from './pages/Faq.jsx';
import Search from './pages/Search.jsx';
import Accessibility from './pages/Accessibility.jsx';
import NotFound from './pages/NotFound.jsx';
import DevOverlay from './components/DevOverlay.jsx';

export default function App() {
  return (
    <MapProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/trail" element={<Trail />} />
          <Route path="/stages" element={<StagesIndex />} />
          <Route path="/stages/:id" element={<Stage />} />
          <Route path="/planner" element={<Planner />} />
          <Route path="/plan" element={<Plan />} />
          <Route path="/stay" element={<Stays />} />
          <Route path="/stay/:id" element={<StayPage />} />
          <Route path="/transport" element={<Transport />} />
          <Route path="/water" element={<Water />} />
          <Route path="/safety" element={<Safety />} />
          <Route path="/conditions" element={<Conditions />} />
          <Route path="/navigation" element={<Navigation />} />
          <Route path="/report" element={<Report />} />
          <Route path="/conduct" element={<Conduct />} />
          <Route path="/journal" element={<JournalIndex />} />
          <Route path="/journal/:slug" element={<JournalPost />} />
          <Route path="/association" element={<Association />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="/search" element={<Search />} />
          <Route path="/accessibility" element={<Accessibility />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
      <DevOverlay />
    </MapProvider>
  );
}
