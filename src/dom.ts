import '@nativescript-community/react';
import { makeView, registerElement, scope } from 'dominative';
import { View } from '@triniwiz/nativescript-masonkit';
import { getMasonKitElements } from '@triniwiz/nativescript-masonkit/elements';
import { Svg } from '@nativescript/canvas-svg';

View.preflight = true;

function masonContainer(base: any) {
  const view: any = makeView(base, { childrenPolicy: 'layout' });

  return class MasonElement extends view {
    constructor(...args: any[]) {
      super(...args);
      this.__dominative_role = 'Layout';
    }

    __dominative_onInsertChild(child: any, ref: any) {
      if (child.nodeType === 3) {
        try {
          super.insertBefore(child, ref ?? child.nextSibling ?? null);
        } catch {
          super.insertBefore(child, ref ?? null);
        }
        return;
      }
      if (!ref) {
        const next = child.nextSibling;
        if (next != null) {
          try {
            super.insertBefore(child, next);
            return;
          } catch {
            // Fall through to append.
          }
        }
        this.addChild(child);
        return;
      }
      super.__dominative_onInsertChild(child, ref);
    }

    __dominative_onRemoveChild(child: any) {
      if (child.nodeType === 3) {
        super.removeChild(child);
        return;
      }
      super.__dominative_onRemoveChild(child);
    }
  };
}

function register(tag: string, element: any) {
  delete (scope as Record<string, unknown>)[tag];
  registerElement(tag, element);
}

for (const { tag, ctor, isContainer } of getMasonKitElements()) {
  register(tag.toLowerCase(), isContainer ? masonContainer(ctor) : makeView(ctor, {}));
}

register('svg', makeView(Svg, {}));
