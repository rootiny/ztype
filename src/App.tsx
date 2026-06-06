import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import BubbleGame from "@/pages/BubbleGame";
import AdventureGame from "@/pages/AdventureGame";
import RacingGame from "@/pages/RacingGame";
import Achievements from "@/pages/Achievements";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/bubble" element={<BubbleGame />} />
        <Route path="/adventure" element={<AdventureGame />} />
        <Route path="/racing" element={<RacingGame />} />
        <Route path="/achievements" element={<Achievements />} />
      </Routes>
    </Router>
  );
}
