import { BrowserRouter, Route, Routes } from 'react-router-dom';

function PortalHome() {
  return <main>Institution Portal (SYNTHETIC DEMO)</main>;
}

export function PortalApp() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="*" element={<PortalHome />} />
      </Routes>
    </BrowserRouter>
  );
}
