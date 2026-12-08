import { useContext } from "react";
import ContentContext from "../utils/ContentContext";
import CollapsibleList from "../components/CollapsibleList";
import AskAIFab from "../components/AskAIFab";
import { groupFaqsByCategory, normalizeFaqs } from "../utils/faqCategories";

function Faqs() {
  const rawContents = useContext(ContentContext);

  const contents = normalizeFaqs(rawContents?.faqs);
  const groups = groupFaqsByCategory(contents);

  return (
    <>
      <h1>{contents.title}</h1>
      {groups.map((group) => (
        <section key={group.id}>
          <h2 className="section-title" style={styles.categoryTitle}>
            {group.name}
          </h2>
          <CollapsibleList
            items={group.items}
            fieldMap={{ heading: "question", content: "answer", pdf: "pdfPath" }}
          />
        </section>
      ))}
      <AskAIFab />
    </>
  );
}

const styles = {
  categoryTitle: {
    maxWidth: "900px",
    margin: "0 auto",
    padding: "10px 40px 0",
    boxSizing: "border-box",
  },
};

export default Faqs;
