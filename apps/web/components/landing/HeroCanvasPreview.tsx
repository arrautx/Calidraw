"use client";
import { useState } from "react";
import {
  createTLStore,
  defaultShapeUtils,
  Tldraw,
  type Editor,
  type TLComponents,
} from "tldraw";

import "tldraw/tldraw.css";

const previewComponents: TLComponents = {
  MenuPanel: null,
  PageMenu: null,
  NavigationPanel: null,
  DebugPanel: null,
  DebugMenu: null,
  SharePanel: null,
  PeopleMenu: null,
  HelperButtons: null,
};

export function HeroCanvasPreview() {
  const [store] = useState(() =>
    createTLStore({ shapeUtils: defaultShapeUtils }),
  );

  function handleMount(editor: Editor) {
    editor.user.updateUserPreferences({
      name: "Guest",
      colorScheme: "light",
    });
  }

  return (
    <div
      className="h-[420px] w-full bg-white sm:h-[520px] lg:h-[620px]"
      data-tldraw-container
      data-color-mode="light"
    >
      <Tldraw
        store={store}
        onMount={handleMount}
        components={previewComponents}
      />
    </div>
  );
}
