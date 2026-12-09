import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar.jsx";
import Topbar from "./Topbar.jsx";
import Modal from "../common/Modal.jsx";
import TransferForm from "../transfers/TransferForm.jsx";
import { useApp } from "../../context/AppContext.jsx";

export default function AppLayout() {
  const [navOpen, setNavOpen] = useState(false);
  const { pathname } = useLocation();
  const { newTransferOpen, setNewTransferOpen } = useApp();
  const close = () => setNewTransferOpen(false);

  useEffect(() => setNavOpen(false), [pathname]);

  return (
    <div className="flex min-h-screen">
      <Sidebar open={navOpen} onClose={() => setNavOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onMenu={() => setNavOpen(true)} />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
      <Modal open={newTransferOpen} onClose={close} title="New transfer" description="Send USD to a recipient of the selected customer.">
        <TransferForm onClose={close} />
      </Modal>
    </div>
  );
}
