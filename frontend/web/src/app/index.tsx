import { MemoryRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Care } from './care/Care.js';
import { Directory } from './directory/Directory.js';
import { Emergency } from './emergency/Emergency.js';
import { Helper } from './helper/Helper.js';
import { More } from './More.js';
import { Passport } from './passport/Passport.js';
import { Plan } from './plan/Plan.js';
import { RightNow } from './rightnow/RightNow.js';
import { Rights } from './rights/Rights.js';
import { Settings } from './settings/Settings.js';
import { Shell } from './shell/Shell.js';
import { TechAbuse } from './techabuse/TechAbuse.js';
import { Triage } from './triage/Triage.js';
import { Trust } from './trust/Trust.js';
import { Vault } from './vault/Vault.js';

export default function ProtectedApp() {
  return (
    <MemoryRouter initialEntries={['/now']}>
      <Routes>
        <Route element={<Shell />}>
          <Route path="/now" element={<RightNow />} />
          <Route path="/triage" element={<Triage />} />
          <Route path="/plan" element={<Plan />} />
          <Route path="/care" element={<Care />} />
          <Route path="/rights" element={<Rights />} />
          <Route path="/tech" element={<TechAbuse />} />
          <Route path="/find" element={<Directory />} />
          <Route path="/passport" element={<Passport />} />
          <Route path="/helper" element={<Helper />} />
          <Route path="/vault" element={<Vault />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/trust" element={<Trust />} />
          <Route path="/emergency" element={<Emergency />} />
          <Route path="/more" element={<More />} />
          <Route path="*" element={<Navigate to="/now" replace />} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}
