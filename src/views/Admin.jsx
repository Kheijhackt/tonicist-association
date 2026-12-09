import { useState, useContext } from "react";
import ContentContext from "../utils/ContentContext";
import AdminLogin from "./admin/AdminLogin";
import HomeEditor from "./admin/components/HomeEditor";
import EventsEditor from "./admin/components/EventsEditor";
import PerformancesEditor from "./admin/components/PerformancesEditor";
import ResourcesEditor from "./admin/components/ResourcesEditor";
import GroupPhotosEditor from "./admin/components/GroupPhotosEditor";
import FunnyMomentsEditor from "./admin/components/FunnyMomentsEditor";
import FaqsEditor from "./admin/components/FaqsEditor";
import AboutEditor from "./admin/components/AboutEditor";
import LoadingModal from "../components/LoadingModal";
import DisplayAlert from "../components/DisplayAlert";
import AnnouncerEditor from "./admin/components/AnnouncerEditor";
import { normalizeFaqs } from "../utils/faqCategories";

export default function Admin() {
  const contextData = useContext(ContentContext);
  const [authenticated, setAuthenticated] = useState(false);
  const [data, setData] = useState(contextData);
  const [loading, setLoading] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [enteredPassword, setEnteredPassword] = useState(""); // This is the entered password from the user
  const [alert, setAlert] = useState(null);

  async function save() {
    setLoading(true);
    let result = {};
    const content = data?.faqs
      ? { ...data, faqs: normalizeFaqs(data.faqs) }
      : data;
    try {
      const res = await fetch("/api/update-gist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, password: enteredPassword }),
      });

      try {
        result = await res.json();
      } catch {
        result = { error: "Server returned invalid JSON" };
      }

      if (res.ok) {
        setAlert({
          severity: "success",
          message: "Saved successfully",
          visible: true,
        });
      } else {
        setAlert({
          severity: "error",
          message: `${result.error || "Unknown error"}`,
          visible: true,
        });
      }
    } catch (err) {
      setAlert({ severity: "error", message: `${err.message}`, visible: true });
    }
    setLoading(false);
  }

  function describeRefresh(mode, result) {
    const pending = result.pendingNotes?.length
      ? ` Waiting on a YouTube recap, so not listed: ${result.pendingNotes.join(", ")}.`
      : "";
    const collection = result.collection || {};
    const scan = ` Collection scan: ${collection.videosWithChapters || 0} videos with chapters, ${
      collection.videosWithoutChapters || 0
    } without${
      collection.fetchErrors?.length
        ? `, ${collection.fetchErrors.length} description fetch failed`
        : ""
    }.`;
    const cleaned = collection.prunedTimes
      ? ` Dropped the stored start time on ${collection.prunedTimes} collection ${
          collection.prunedTimes === 1 ? "entry" : "entries"
        }.`
      : "";
    if (mode === "soft") {
      const parts = [
        `${result.performancesAdded?.length || 0} performances`,
        `${result.groupPhotosAdded || 0} group photos`,
        `${result.funnyMomentsAdded || 0} funny moments`,
        `${collection.added || 0} collection entries (${collection.total || 0} total)`,
      ];
      const stale = result.staleLinks?.length
        ? ` Run a hard refresh to repair: ${result.staleLinks.join("; ")}`
        : "";
      return `Added ${parts.join(", ")}.${cleaned}${scan}${stale}${pending}`;
    }
    const removed = [
      ...(result.removedPerformances || []),
      ...(result.removedCollection || []),
      ...(result.removedGroupPhotos || []),
      ...(result.removedFunnyMoments || []),
    ];
    const retained = collection.retained
      ? ` ${collection.retained} collection entries kept because their description could not be read.`
      : "";
    return `Rebuilt ${result.performances} performances, ${result.groupPhotos} group photos, ${
      result.funnyMoments
    } funny moments and ${collection.total || 0} collection entries.${retained}${cleaned}${scan}${
      removed.length ? ` Removed: ${removed.join(", ")}.` : ""
    }${pending}`;
  }

  // The refresh writes straight to the Gist, so the editor state is re-read instead of reused.
  async function refresh(mode) {
    if (mode === "hard") {
      const confirmed = window.confirm(
        "Hard refresh rebuilds performances, group photos, funny moments and the collection from Google Drive and YouTube. Manual edits in those sections are overwritten and links missing from Drive are deleted. Collection entries are kept only when their video description could not be read. Continue?",
      );
      if (!confirmed) return;
    }

    setLoading(true);
    let result = {};
    try {
      const res = await fetch(`/api/${mode}-refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: enteredPassword }),
      });

      try {
        result = await res.json();
      } catch {
        result = { error: "Server returned invalid JSON" };
      }

      if (!res.ok) throw new Error(result.error || "Unknown error");

      const fresh = await fetch(`/api/get-gist?timestamp=${Date.now()}`).then((r) => r.json());
      setData(fresh);
      setAlert({
        severity: "success",
        message: result.gistWritten ? describeRefresh(mode, result) : "Already up to date",
        visible: true,
      });
    } catch (err) {
      setAlert({ severity: "error", message: `${err.message}`, visible: true });
    }
    setLoading(false);
  }

  const sections = {
    announcements: (
      <AnnouncerEditor
        announcements={data.announcements}
        onChange={(announcements) => setData({ ...data, announcements })}
      />
    ),
    home: (
      <HomeEditor
        home={data.home}
        onChange={(home) => setData({ ...data, home })}
      />
    ),
    events: (
      <EventsEditor
        events={data.events}
        onChange={(events) => setData({ ...data, events })}
      />
    ),
    performances: (
      <PerformancesEditor
        performances={data.performances}
        onChange={(performances) => setData({ ...data, performances })}
      />
    ),
    resources: (
      <ResourcesEditor
        resources={data.resources}
        onChange={(resources) => setData({ ...data, resources })}
      />
    ),
    groupPhotos: (
      <GroupPhotosEditor
        groupPhotos={data.gallery.groupPhotos}
        onChange={(groupPhotos) =>
          setData({ ...data, gallery: { ...data.gallery, groupPhotos } })
        }
      />
    ),
    funnyMoments: (
      <FunnyMomentsEditor
        funnyMoments={data.gallery.funnyMoments}
        onChange={(funnyMoments) =>
          setData({ ...data, gallery: { ...data.gallery, funnyMoments } })
        }
      />
    ),
    faqs: (
      <FaqsEditor
        faqs={data.faqs}
        onChange={(faqs) => setData({ ...data, faqs })}
      />
    ),
    about: (
      <AboutEditor
        about={data.about}
        onChange={(about) => setData({ ...data, about })}
      />
    ),
  };

  return (
    <div style={{ padding: 20, position: "relative" }}>
      <LoadingModal visible={loading} />
      <h1>Admin Panel</h1>

      {/* Dropdown */}
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          marginBottom: 20,
        }}
      >
        <select
          value={activeSection}
          onChange={(e) => setActiveSection(e.target.value)}
          style={{
            padding: "8px 12px",
            borderRadius: 8,
            border: "1px solid #ccc",
            outline: "none",
            backgroundColor: "#fff",
            fontSize: "16px",
            cursor: "pointer",
          }}
        >
          <option value="announcements">Announcements</option>
          <option value="home">Home</option>
          <option value="events">Events</option>
          <option value="performances">Performances</option>
          <option value="resources">Resources</option>
          <option value="groupPhotos">Gallery - Group Photos</option>
          <option value="funnyMoments">Gallery - Funny Moments</option>
          <option value="faqs">FAQs</option>
          <option value="about">About</option>
        </select>
      </div>

      {/* Active editor */}
      {sections[activeSection]}

      <br />
      <br />
      <button
        onClick={save}
        disabled={loading}
        style={{
          width: "100%",
          padding: "10px 0",
          fontSize: "20px",
          borderRadius: "20px",
          cursor: "pointer",
        }}
      >
        {loading ? "Saving..." : "Save All"}
      </button>

      <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
        <button
          onClick={() => refresh("soft")}
          disabled={loading}
          style={{
            flex: 1,
            padding: "10px 0",
            fontSize: "18px",
            borderRadius: "20px",
            cursor: "pointer",
          }}
        >
          Soft Refresh From Drive &amp; YouTube
        </button>
        <button
          onClick={() => refresh("hard")}
          disabled={loading}
          style={{
            flex: 1,
            padding: "10px 0",
            fontSize: "18px",
            borderRadius: "20px",
            cursor: "pointer",
          }}
        >
          Hard Refresh From Drive &amp; YouTube
        </button>
      </div>

      {/* Admin password modal */}
      {!authenticated && (
        <AdminLogin
          isLoading={(isLoading) => setLoading(isLoading)}
          onAuthenticated={(pwd) => {
            setEnteredPassword(pwd);
            setAuthenticated(true);
          }}
        />
      )}

      {/* Alert */}
      {alert && (
        <DisplayAlert
          severity={alert.severity}
          message={alert.message}
          visible={alert.visible}
          onClose={() => setAlert({ ...alert, visible: false })}
        />
      )}
    </div>
  );
}
