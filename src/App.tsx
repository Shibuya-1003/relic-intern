import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { CareerProvider } from './context/CareerContext';
import { ToastProvider } from './context/ToastContext';
import { AppLayout } from './components/layout/AppLayout';
import { DashboardPage } from './pages/DashboardPage';
import { RecordsPage } from './pages/RecordsPage';
import { RecordFormPage } from './pages/RecordFormPage';
import { RecordDetailPage } from './pages/RecordDetailPage';
import { ResumePage } from './pages/ResumePage';
import { ReflectionPage } from './pages/ReflectionPage';
import { SettingsPage } from './pages/SettingsPage';
import { NotFoundPage } from './pages/NotFoundPage';

export default function App() {
  return (
    <ToastProvider>
      <CareerProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<AppLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="records" element={<RecordsPage />} />
              <Route path="records/new" element={<RecordFormPage />} />
              <Route path="records/:id" element={<RecordDetailPage />} />
              <Route path="records/:id/edit" element={<RecordFormPage />} />
              <Route path="reflection" element={<ReflectionPage />} />
              <Route path="resume" element={<ResumePage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </CareerProvider>
    </ToastProvider>
  );
}
