
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";
import MainLayout from "./layouts/MainLayout";
import Dashboard from "./pages/Dashboard";
import ExperimentDesigner from "./pages/ExperimentDesigner";
import SampleSize from "./pages/SampleSize";
import ABTesting from "./pages/ABTesting";
import Bayesian from "./pages/Bayesian";
import PSM from "./pages/PSM";
import DiD from "./pages/DiD";
import SyntheticControl from "./pages/SyntheticControl";
import DatasetUpload from "./pages/DatasetUpload";
import Settings from "./pages/Settings";
import MultipleTesting from "./pages/MultipleTesting";
import SequentialTesting from "./pages/SequentialTesting";



export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/experiments" element={<ExperimentDesigner />} />
          <Route path="/sample-size" element={<SampleSize />} />
          <Route path="/ab-testing" element={<ABTesting />} />
          <Route path="/bayesian" element={<Bayesian />} />
          <Route path="/psm" element={<PSM />} />
          <Route path="/did" element={<DiD />} />
          <Route path="/synthetic-control" element={<SyntheticControl />} />
          <Route path="/upload" element={<DatasetUpload />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/multiple-testing" element={<MultipleTesting />} />
          <Route path="/sequential-testing" element={<SequentialTesting />} />


        </Route>
      </Routes>
    </BrowserRouter>
  );
}
