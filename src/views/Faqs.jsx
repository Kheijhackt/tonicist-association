import { useContext } from "react";
import ContentContext from "../utils/ContentContext";
import CollapsibleList from "../components/CollapsibleList";
import AskAIFab from "../components/AskAIFab";

function Faqs() {
  const rawContents = useContext(ContentContext);

  const contents = rawContents.faqs;
  const faqs = contents.items;

  return (
    <>
      <h1>{contents.title}</h1>
      <CollapsibleList
        items={faqs}
        fieldMap={{ heading: "question", content: "answer", pdf: "pdfPath" }}
      />
      <AskAIFab />
    </>
  );
}

export default Faqs;
