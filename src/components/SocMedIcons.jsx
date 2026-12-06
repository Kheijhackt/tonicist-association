import { SocialIcon } from "react-social-icons";
import { seasonColor } from "../season-themes";

/**
 * A component that displays social media icons with links to Tonicist Association's profiles.
 *
 * @returns {React.ReactElement} - JSX element for the SocMedIcons component
 * @example
 * const SocMedIcons = <SocMedIcons />;
 */
const SocMedIcons = () => {
  const socialLinks = [
    [
      "https://mail.google.com/mail/?view=cm&fs=1&to=tonicistassociation@gmail.com",
      "email",
    ],
    ["https://youtube.com/@tonicistassociation?si=0QO-S51ELzSIW9ww", "youtube"],
    ["https://www.facebook.com/profile.php?id=61573432071856", "facebook"],
    ["https://www.instagram.com/tonicistassociation/", "instagram"],
  ];

  return (
    <div style={styles.container}>
      {socialLinks.map(([url, network], index) => (
        <SocialIcon
          key={index}
          url={url}
          target="_blank"
          network={network}
          bgColor={seasonColor("iconColor", "#033333")}
          fgColor="#ffffff"
          style={styles.icon}
        />
      ))}
    </div>
  );
};

// Inline styles with responsive adjustments
const styles = {
  container: {
    display: "flex",
    // flexWrap: "wrap",       // allow icons to wrap on small screens
    gap: "20px", // smaller gap for smaller screens
    justifyContent: "center",
    alignItems: "center",
  },
  icon: {
    height: "8vw", // responsive size based on viewport width
    width: "8vw",
    maxHeight: 50, // max size for large screens
    maxWidth: 50,
    minHeight: 40, // min size for small screens
    minWidth: 40,
  },
};

export default SocMedIcons;
