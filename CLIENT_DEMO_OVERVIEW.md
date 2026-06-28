# Client Demo Overview

## Project Summary

This demo is a mobile-first Expo web application for a red packet reward and chat platform. It shows how users can enter chat channels, view red packet messages, claim rewards, check wallet-style balances, browse game/platform content, and manage basic profile actions.

The demo is built to look and feel like a mobile app while running in a browser. It is suitable for product review, client presentation, UI approval, and discussion before connecting the project to a full production backend.

## Demo Purpose

The purpose of this demo is to present the main product flow and user experience:

- How users browse chat channels.
- How red packet reward messages appear inside a channel.
- How users claim rewards.
- How wallet and balance information can be displayed.
- How game/platform content can be connected to the reward flow.
- How an admin/operator can send demo reward messages.

This version uses mock/demo data. Some channels, messages, wallet balances, rewards, and platform details are simulated for presentation.

## Main Features

### 1. Chat And Channel List

The home screen displays a Telegram-style chat/channel list. Each item can show:

- Channel avatar.
- Channel name.
- Latest message preview.
- Unread count.
- Online or activity information.

Users can tap a channel to enter the channel room.

### 2. Channel Room

Inside a channel, users can view chat-style messages and red packet cards. The channel page demonstrates:

- Message list layout.
- Red packet reward cards.
- Reactions and interaction UI.
- Scroll-to-latest behavior.
- Mobile-friendly navigation and header layout.

### 3. Red Packet Claim Flow

The red packet feature is the core interaction in this demo. Users can tap a red packet card and see the claiming experience, including:

- Red packet popup.
- Claim button.
- Reward result display.
- Ranking / claim record view.
- Wallet-style feedback after claiming.

The claim result is simulated in the demo.

### 4. Wallet Page

The wallet page shows how user balance information could be presented. It includes demo values such as:

- IDR balance.
- Bonus/reward balance.
- Frozen amount.
- Withdrawal threshold display.

This page is for visual and flow demonstration only.

### 5. Game And Platform Pages

The demo includes game/platform-related screens to show how the reward system can connect with external platforms or campaign content.

These screens demonstrate:

- Platform detail pages.
- Activity pages.
- Activity order/history pages.
- Buttons for opening online or APK-style platform links.
- Binding/login-related flows for platform accounts.

### 6. Profile Section

The profile section demonstrates account-related pages and settings, including:

- Profile view.
- Profile edit.
- Username update.
- Email binding.
- Password update.
- Language/profile-related UI.

### 7. Admin Demo Page

The admin page is included to demonstrate a simple operator workflow. An admin can:

- Select a demo channel.
- Write a red packet message.
- Send the red packet-style message into the selected channel.
- Preview the current channel selection.

This helps the client understand how promotional rewards or campaign messages could be managed by operators.

## Technical Stack

The demo is built with:

- Expo
- React Native
- React Native Web
- Expo Router
- TypeScript
- Nginx / aaPanel static hosting

The web build is exported as static files and hosted on the server.

## Hosting Notes

The demo is deployed as a static web application. After export, the contents of the `dist` folder are uploaded to the aaPanel website root.

Because the app uses client-side routing, Nginx should route unknown paths back to `index.html`.

Recommended Nginx rule:

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

The demo can be accessed through the server IP address if no domain is available.

## Demo Limitations

This is not yet a production-ready backend-connected system. Current limitations include:

- Mock/demo data is used for many screens.
- Wallet balances are simulated.
- Red packet claim results are simulated.
- Admin sending is a demo workflow.
- Production authentication, payment, security, logging, and API integration would need to be completed separately.

## Client Presentation Summary

This demo presents the core user journey of a red packet reward platform. Users can browse channels, open chat rooms, interact with red packet cards, claim simulated rewards, view wallet information, explore platform/game content, and use profile-related screens.

The admin demo page shows how operators could create and send reward messages into channels. The current project is intended for reviewing the design, product flow, and business concept before final production backend integration.

