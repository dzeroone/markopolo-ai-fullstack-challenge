import { useEffect } from "react";
import Markdown from "react-markdown";

type MarkdownContainerProps = {
  children: string,
  onRenderCompleted?: () => void
}

export default function MarkdownContainer({ children, onRenderCompleted }: MarkdownContainerProps) {
  useEffect(() => {
    if(onRenderCompleted) {
      onRenderCompleted()
    }
  }, [children])
  return (
    <Markdown>{children}</Markdown>
  )
}