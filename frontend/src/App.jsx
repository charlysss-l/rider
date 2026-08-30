import { BrowserRouter, Routes, Route } from "react-router-dom";
import StyleGuide from "./pages/StyleGuide";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/styleguide" element={<StyleGuide/>} />
        <Route path="/" element={<StyleGuide/>} />
      </Routes>
    </BrowserRouter>
  );
}
export default App;
