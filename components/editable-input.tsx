import { cn } from "@/lib/utils"
import { ComponentPropsWithoutRef, FormEvent, HTMLProps, InputEvent, useEffect, useLayoutEffect, useRef } from "react"

interface EditableInputProps extends ComponentPropsWithoutRef<"div">{
  value: string,
  onValueChange: (value: string) => void,
  placeholder?: string,
  disabled?: boolean
}

type SelectionData = {
  range: Range | null,
  startOffset: number | null,
  startContainer: Node | null
}

export default function EditableInput({
  value,
  onValueChange,
  onChange,
  placeholder,
  className,
  disabled,
  ...otherProps
}: EditableInputProps) {
  const inputRef = useRef<HTMLDivElement>(null)
  // Store selection before update
  const selectionData = useRef<SelectionData>({
    range: null,
    startOffset: null,
    startContainer: null,
  });


  const handleInput = () => {
    // Save current selection before React updates
    const selection = window.getSelection();
    if (selection?.rangeCount && selection?.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      selectionData.current = {
        range: range.cloneRange(), // Clone to avoid mutation issues
        startOffset: range.startOffset,
        startContainer: range.startContainer,
      };
    }
    onValueChange(inputRef.current?.textContent || "")
    // setContent(inputRef.current.innerHTML); // Update state
  };

  useEffect(() => {
    // Restore selection after React has rendered
    if(inputRef.current) {
      inputRef.current.textContent = value
    }
    if (selectionData.current.range && inputRef.current) {
      const selection = window.getSelection();
      selection?.removeAllRanges();

      // Find the correct node to set the cursor in
      // This part can be complex depending on your content structure
      // For simple text, contentRef.current.firstChild is often the text node
      const textNode = inputRef.current.firstChild; 
      if (textNode && textNode.nodeType === Node.TEXT_NODE) {
        const newRange = document.createRange();
        newRange.setStart(textNode, selectionData.current.startOffset || 0);
        newRange.setEnd(textNode, selectionData.current.startOffset || 0);
        selection?.addRange(newRange);
      } else {
        // Fallback for more complex content or if textNode is not found
        // You might need more sophisticated logic here to find the correct node
        selection?.addRange(selectionData.current.range);
      }
    }
  }, [value])

  return (
    <div className="flex focus:outline-none">
      <div className={cn("relative w-full min-h-16", disabled && "text-muted-foreground", className)}>
        <div
          ref={inputRef}
          contentEditable={!disabled}
          onInput={handleInput}
          suppressContentEditableWarning={true} // Suppress React warning for contentEditable
          className="size-full outline-0"
          {...otherProps}
        />
        {placeholder && !value ? (
          <div className="absolute top-0 size-full text-muted-foreground pointer-events-none select-none">{placeholder}</div>
        ) : null}
      </div>
    </div>
  )
}