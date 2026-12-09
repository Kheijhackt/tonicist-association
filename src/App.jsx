import "./App.css";
import "./season-themes";
import SeasonDecor from "./season-themes/SeasonDecor";
import NavigationBar from "./components/NavigationBar";
import RadioPlayer from "./components/RadioPlayer";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import ContentContext from "./utils/ContentContext";
import Background from "./components/Background";
import LoadingModal from "./components/LoadingModal";

import Home from "./views/Home";
import Events from "./views/Events";
import Performances from "./views/Performances";
import Collection from "./views/Collection";
import Resources from "./views/Resources";
import Gallery from "./views/Gallery";
import Faqs from "./views/Faqs";
import Assistant from "./views/Assistant";
import About from "./views/About";
import Admin from "./views/Admin";
import { useEffect, useState } from "react";
import PopupAnnouncer from "./views/admin/components/PopupAnnouncer";

function App() {
  const [contents, setContents] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch(`/api/get-gist?timestamp=${Date.now()}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load content");
        setContents(data);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    }

    async function updateVisitCount() {
      // For updating website count
      try {
        const res = await fetch("/api/update-visitCount");
        const data = await res.json();
        if (!res.ok)
          throw new Error(data.error || "Failed to update visit count");
      } catch (err) {
        console.error(err);
      }
    }

    fetchData();
    updateVisitCount();
  }, []);

  return (
    <>
      {/* Show loading modal while fetching */}
      <LoadingModal visible={loading} />

      {/* Only render app content once loaded */}
      {!loading && contents && (
        <ContentContext.Provider value={contents}>
          <PopupAnnouncer
            active={contents.announcements.active}
            title={contents.announcements.title}
            message={contents.announcements.message}
          />
          <Router>
            <SeasonDecor />
            <Background />
            <div className="App" style={{ position: "relative", zIndex: 1 }}>
              <NavigationBar />
              <div className="content">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/events" element={<Events />} />
                  <Route path="/performances" element={<Performances />} />
                  <Route path="/collection" element={<Collection />} />
                  <Route path="/resources" element={<Resources />} />
                  <Route path="/gallery" element={<Gallery />} />
                  <Route path="/faqs" element={<Faqs />} />
                  <Route path="/assistant" element={<Assistant />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/admin" element={<Admin />} />
                </Routes>
              </div>
            </div>
            {/* Outside <Routes>: the music must outlive navigation. */}
            <RadioPlayer />
          </Router>
        </ContentContext.Provider>
      )}
    </>
  );
}

export default App;
