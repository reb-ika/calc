import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Audit } from './audit/Audit.js';
import { Login } from './auth/Login.js';
import { Capacity } from './capacity/Capacity.js';
import { Gaps } from './gaps/Gaps.js';
import { Intake } from './intake/Intake.js';
import { PortalShell } from './layout/PortalShell.js';
import { Referrals } from './referrals/Referrals.js';

export function PortalApp() {
  const [authed, setAuthed] = useState(false);

  return (
    <BrowserRouter>
      {authed ? (
        <Routes>
          <Route element={<PortalShell onExit={() => setAuthed(false)} />}>
            <Route path="/intake" element={<Intake />} />
            <Route path="/referrals" element={<Referrals />} />
            <Route path="/capacity" element={<Capacity />} />
            <Route path="/gaps" element={<Gaps />} />
            <Route path="/audit" element={<Audit />} />
            <Route path="*" element={<Navigate to="/intake" replace />} />
          </Route>
        </Routes>
      ) : (
        <Login onEnter={() => setAuthed(true)} />
      )}
    </BrowserRouter>
  );
}
