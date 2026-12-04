# Shop app clone

A consumer Shop app clone built with NativeScript 9, React 19, [`@triniwiz/nativescript-masonkit`](https://github.com/triniwiz/nativescript-mason), Tailwind CSS 4, and [`@rafaelaugusto/jolt`](https://github.com/rafaelaugusto/jolt). Every layout renders to native Android views through MasonKit's Rust layout engine, and motion runs through Jolt's native `ObjectAnimator`, gesture, gradient, and particle drivers.

## Screenshots

Captured on an Android API 36 emulator (`1080x2400`).

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/home.png" width="210" alt="Home feed" /><br /><sub><b>Home</b></sub></td>
    <td align="center"><img src="docs/screenshots/search.png" width="210" alt="Search and explore" /><br /><sub><b>Search</b></sub></td>
    <td align="center"><img src="docs/screenshots/product-detail.png" width="210" alt="Product detail" /><br /><sub><b>Product detail</b></sub></td>
    <td align="center"><img src="docs/screenshots/store.png" width="210" alt="Merchant storefront" /><br /><sub><b>Storefront</b></sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/cart.png" width="210" alt="Multi-merchant cart" /><br /><sub><b>Cart</b></sub></td>
    <td align="center"><img src="docs/screenshots/shop-pay.png" width="210" alt="Shop Pay bottom sheet" /><br /><sub><b>Shop Pay</b></sub></td>
    <td align="center"><img src="docs/screenshots/order-tracking.png" width="210" alt="Order tracking with delivery confetti" /><br /><sub><b>Order tracking</b></sub></td>
    <td align="center"><img src="docs/screenshots/shop-cash.png" width="210" alt="Shop Cash wallet" /><br /><sub><b>Shop Cash</b></sub></td>
  </tr>
</table>

## What is included

The app uses local catalog and order data in `src/data/catalog.ts` behind a typed reducer in `src/state/shopStore.tsx` and an overlay stack in `src/model/navigation.ts`.

- **Home** (`src/screens/HomeScreen.tsx`): Shop wordmark, live Shop Cash balance pill, active delivery hero card with a vector route map, followed shops strip, claimable Shop Cash offers, category filters, and a two-column product grid.
- **Search** (`src/screens/SearchScreen.tsx`): Live keyword search, category and sort filters, trending shops carousel, and filtered product grid.
- **Orders and tracking** (`src/screens/OrdersScreen.tsx`, `src/screens/OrderDetailScreen.tsx`): Active and delivered shipment filters, vector route map (`src/ui/RouteMapSvg.tsx`), five-stage milestone stepper, tracking number copy state, buy-again actions, and a live tracking simulator.
- **Saved** (`src/screens/SavedScreen.tsx`): Saved products grid and followed shops list.
- **Storefront** (`src/screens/StoreScreen.tsx`): Branded merchant cover banner, follow toggle, claimable store offer, and merchant catalog grid.
- **Product detail** (`src/screens/ProductDetailScreen.tsx`): Image gallery switcher, merchant link, Shop Cash earn preview, color swatches, size selector, add to cart, and direct Shop Pay checkout.
- **Multi-merchant cart** (`src/screens/CartScreen.tsx`): Cart items grouped by store with per-store subtotals, quantity steppers, slide-out removal, and per-store Shop Pay checkout.
- **Shop Pay checkout** (`src/screens/ShopPaySheet.tsx`): Drag-to-dismiss bottom sheet with shipping speed options, card, Shop Pay Installments, Google Pay, and Shop Cash auto-redemption that creates a new tracked order.
- **Shop Cash wallet** (`src/screens/ShopCashSheet.tsx`): Balance card with an animated native gradient, claimable offers, and transaction history.
- **Motion layer** (`src/ui/motion.ts`): Native Jolt spring transitions, staggered grid and list entrances, rubberband drag-to-dismiss sheets, breathing delivery dots, jelly swatches, spring toggles, haptics, and order confetti.

## Tech stack

- NativeScript 9 with Vite (`@nativescript/vite`) and `@nativescript-community/react`
- `@triniwiz/nativescript-masonkit` (`^1.0.0-rc.0`) with `dominative` for HTML-shaped native views (`div`, `scroll`, `img`, `input`, `button`, `span`)
- Tailwind CSS 4 with `postcss-masonkit.mjs` preserving Flexbox and CSS Grid properties for MasonKit
- `@nativescript/canvas-svg` for synchronous vector icons and tracking maps
- `@rafaelaugusto/jolt` (`^0.1.0-rc.20`) for native springs, drag physics, gradients, haptics, and confetti

## Requirements

- Node.js 20 or later
- NativeScript CLI (`npm install -g nativescript`)
- Android SDK, Java 21, and an Android emulator or physical device

## Run locally

1. Install dependencies.

```sh
npm install
```

2. Run TypeScript checks.

```sh
npm run typecheck
```

3. Run on an Android emulator or connected Android device.

```sh
npm run android
```

To run with Vite HMR enabled, use `ns run android` on a clean Android build (`ns run android --clean` if switching from a non-HMR APK).

## Build a single-ABI Android APK

To produce a smaller debug or release APK for one architecture, prepare the project and pass `-Pabis` to Gradle inside `platforms/android`.

Debug build for an `x86_64` emulator:

```sh
ns prepare android
cd platforms/android
./gradlew assembleDebug -Pabis=x86_64
```

Signed release build for an `arm64-v8a` phone using your local Android debug keystore:

```sh
ns prepare android --release
cd platforms/android
./gradlew assembleRelease -Prelease -Pabis=arm64-v8a \
	-PksPath="$HOME/.android/debug.keystore" \
	-PksPassword=android \
	-Palias=androiddebugkey \
	-Ppassword=android
```

## Project layout

```text
src/
├── app.tsx              NativeScript React entry point
├── app.css              Tailwind 4 theme tokens and platform variants
├── dom.ts               MasonKit and Canvas SVG element registration
├── data/catalog.ts      Curated stores, products, offers, and orders
├── model/               Branded domain types and overlay navigation state
├── platform/            Android safe-area insets and status bar setup
├── state/shopStore.tsx  Normalized reducer and React context store
├── screens/             10 Shop screens and checkout/wallet sheets
└── ui/                  Shared theme, icons, route map, dock, cards, and Jolt motion
```
