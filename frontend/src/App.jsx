import { useEffect } from 'react';
import { useStore } from './store/useStore.js';
import Header from './components/Header.jsx';
import Sidebar from './components/Sidebar.jsx';
import MapView from './components/MapView.jsx';
import RoutesPanel from './components/RoutesPanel.jsx';
import BottomDrawer from './components/BottomDrawer.jsx';
import Dashboard from './components/Dashboard.jsx';
import KnowledgeGraphView from './components/KnowledgeGraphView.jsx';
import { X } from 'lucide-react';

export default function App() {
  const view = useStore(s => s.view);
  const computeRoutes = useStore(s => s.computeRoutes);
  const { mobileSidebar, mobileRoutes, toggleMobileSidebar, toggleMobileRoutes } = useStore();

  useEffect(() => {
    computeRoutes();
  }, [computeRoutes]);

  return (
    <div className="h-screen flex flex-col bg-ink-50 text-ink-900 overflow-hidden">
      <Header />
      <div className="flex-1 flex overflow-hidden relative">
        {view === 'map' && (
          <>
            {/* Desktop Sidebar (always visible on lg+) */}
            <div className="hidden lg:block">
              <Sidebar />
            </div>

            {/* Mobile Sidebar — slide-in overlay with backdrop blur */}
            <div
              className={`lg:hidden fixed inset-0 z-30 transition-opacity ${
                mobileSidebar ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
              }`}
            >
              <div
                className="absolute inset-0 bg-black/30 backdrop-blur-[2px]"
                onClick={toggleMobileSidebar}
              />
              <div
                className={`absolute left-0 top-14 bottom-0 transition-transform duration-300 ease-out ${
                  mobileSidebar ? 'translate-x-0' : '-translate-x-full'
                }`}
              >
                <div className="relative h-full">
                  <Sidebar />
                  <button
                    onClick={toggleMobileSidebar}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white border border-ink-200 shadow-soft flex items-center justify-center text-ink-600 hover:text-ink-900 z-10"
                    aria-label="Close panel"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <main className="flex-1 relative min-w-0">
              <MapView />
              <BottomDrawer />
            </main>

            {/* Desktop Routes Panel */}
            <div className="hidden lg:block">
              <RoutesPanel />
            </div>

            {/* Mobile Routes Panel — slide-in from right */}
            <div
              className={`lg:hidden fixed inset-0 z-30 transition-opacity ${
                mobileRoutes ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
              }`}
            >
              <div
                className="absolute inset-0 bg-black/30 backdrop-blur-[2px]"
                onClick={toggleMobileRoutes}
              />
              <div
                className={`absolute right-0 top-14 bottom-0 transition-transform duration-300 ease-out ${
                  mobileRoutes ? 'translate-x-0' : 'translate-x-full'
                }`}
              >
                <div className="relative h-full">
                  <RoutesPanel />
                  <button
                    onClick={toggleMobileRoutes}
                    className="absolute top-2 left-2 w-7 h-7 rounded-full bg-white border border-ink-200 shadow-soft flex items-center justify-center text-ink-600 hover:text-ink-900 z-10"
                    aria-label="Close panel"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
        {view === 'dashboard' && <Dashboard />}
        {view === 'knowledge' && <KnowledgeGraphView />}
      </div>
    </div>
  );
}
