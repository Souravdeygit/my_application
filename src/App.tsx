import LoginPage from './Component/LoginPage'
import './App.css'
import Dashboard from './Component/Dashboard';
import { Routes, Route, Navigate } from "react-router-dom";
import Users from "./Component/users";
import Layout from "./Component/LayOut";
import JewelleryMaking from './Component/JewelleryMaking';
import JewelleryDetails from './Component/JewelleryDetails';
import Employees from './Component/Employees';
import StoneStock from './Component/StoneStock';
import Profile from './Component/Profile';
import Settings from './Component/Settings';
import JewelleryCosting from './Component/JewelleryCosting';

function App() {
  return (
    <Routes>

      {/* Pages WITHOUT Navbar */}
      <Route path="/" element={<LoginPage />} />

      {/* Pages WITH Navbar  */}
      <Route element={<Layout />}>

        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/users" element={<Users />} />

        <Route path="/JewelleryDetails" element={<JewelleryDetails />} />

        <Route path="/JewelleryMaking" element={<JewelleryMaking />} />
        
        <Route path="/StoneStock" element={<StoneStock />} />

        <Route path="/JewelleryCosting" element={<JewelleryCosting />} />

        <Route path="/Employees" element={<Employees />} />

         <Route path="/Profile" element={<Profile />} />

         <Route path="/Settings" element={<Settings />} />


      </Route>

      {/* Unknown URL */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
}

export default App;
