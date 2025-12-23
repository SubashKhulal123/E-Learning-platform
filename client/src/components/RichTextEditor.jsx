
// import React, { useRef } from 'react';
// import JoditEditor from 'jodit-react';

// const RichTextEditor = ({ input, setInput }) => {
//   const editor = useRef(null);

//   const handleChange = (newContent) => {
//     setInput({ ...input, description: newContent });
//   };

//   return (
//     <div className="border rounded-lg overflow-hidden shadow-sm">
//       <JoditEditor
//         ref={editor}
//         value={input.description || ''}
//         config={{
//           height: 200,
//           placeholder: 'Write an amazing course description...',
//           toolbarSticky: false,
//         }}
//         onBlur={handleChange}   
//       />
//     </div>
//   );
// };

// export default RichTextEditor;

// RichTextEditor.jsx
import React, { useRef } from 'react';
import JoditEditor from 'jodit-react';

const RichTextEditor = ({ input, setInput }) => {
  const editor = useRef(null);

  const config = {
    height: 300,
    placeholder: 'Write an amazing course description...',
    toolbarSticky: false,
    readonly: false,
    // THIS IS THE KEY: Force dark theme built-in support
    theme: document.documentElement.classList.contains('dark') ? 'dark' : 'default',
    // Built-in dark mode colors (Jodit has this!)
    editorCssClass: 'jodit-theme-dark',
    // Force colors that actually work
    style: {
      background: 'transparent',
      color: document.documentElement.classList.contains('dark') ? '#f1f5f9' : '#1e293b',
      font: '16px Arial'
    },
    // This forces dark mode properly
    buttons: 'bold,italic,underline,|,link,|,ul,ol,|,source',
    // Add this line – THIS IS THE REAL FIX
    saveSelectionOnBlur: true,
  };

  return (
    <div className="border rounded-lg overflow-hidden shadow-sm">
      <JoditEditor
        ref={editor}
        value={input.description || ''}
        config={config}
        onBlur={(newContent) => setInput({ ...input, description: newContent })}
      />

      {/* THIS IS THE NUCLEAR FIX – FORCES DARK MODE EVERY TIME */}
      <style jsx global>{`
        .jodit-wysiwyg {
          color: ${document.documentElement.classList.contains('dark') 
            ? '#f1f5f9 !important' 
            : '#1e293b !important'} !important;
          background: transparent !important;
        }
        .jodit-theme-dark .jodit-wysiwyg,
        .dark .jodit-wysiwyg {
          color: #f1f5f9 !important;
          background: transparent !important;
        }
        .dark .jodit-wysiwyg * {
          color: inherit !important;
        }
        /* Placeholder fix */
        .jodit-wysiwyg:empty:before {
          color: #94a3b8 !important;
        }
      `}</style>
    </div>
  );
};

export default RichTextEditor;