import type { InstallPlatform } from "@/lib/pwa";

/** How one browser's "Add to Home Screen" flow looks, for the animated guide. */
export interface InstallGuide {
  /** Where the browser keeps its address bar and menu button. */
  toolbar: "top" | "bottom";
  menuIcon: "dots" | "kebab" | "share" | "burger";
  /** iOS opens a sheet from the bottom; Android drops a menu from the top. */
  menuStyle: "sheet" | "dropdown";
  /** Translation keys; rendered with t() by the phone demo. */
  menuItems: string[];
  target: string;
  confirm: { title: string; action: string; style: "ios" | "android" };
  steps: { text: string; detail?: string }[];
  /** Name of the menu button, for the step text and screen readers. */
  menuName: string;
}

const iosShareItems = [
  "pwa.menu.copy",
  "pwa.menu.addToFavorites",
  "pwa.menu.addToHomeScreen",
  "pwa.menu.findOnPage",
];

const androidMenuItems = [
  "pwa.menu.newTab",
  "pwa.menu.history",
  "pwa.menu.bookmarks",
  "pwa.menu.addToHomeScreenLower",
  "pwa.menu.settings",
];

const guides: Record<Exclude<InstallPlatform, "desktop">, InstallGuide> = {
  "ios-safari": {
    toolbar: "bottom",
    menuIcon: "dots",
    menuName: "···",
    menuStyle: "sheet",
    menuItems: iosShareItems,
    target: "pwa.menu.addToHomeScreen",
    confirm: {
      title: "pwa.menu.addToHomeScreen",
      action: "pwa.confirm.add",
      style: "ios",
    },
    steps: [
      {
        text: "pwa.guides.iosSafari.text1",
        detail: "pwa.guides.iosSafari.detail1",
      },
      {
        text: "pwa.guides.iosSafari.text2",
        detail: "pwa.guides.iosSafari.detail2",
      },
      {
        text: "pwa.guides.iosSafari.text3",
        detail: "pwa.guides.iosSafari.detail3",
      },
    ],
  },
  "ios-chrome": {
    toolbar: "top",
    menuIcon: "share",
    menuName: "Share",
    menuStyle: "sheet",
    menuItems: iosShareItems,
    target: "pwa.menu.addToHomeScreen",
    confirm: {
      title: "pwa.menu.addToHomeScreen",
      action: "pwa.confirm.add",
      style: "ios",
    },
    steps: [
      {
        text: "pwa.guides.iosChrome.text1",
        detail: "pwa.guides.iosChrome.detail1",
      },
      {
        text: "pwa.guides.iosChrome.text2",
        detail: "pwa.guides.iosChrome.detail2",
      },
      {
        text: "pwa.guides.iosChrome.text3",
        detail: "pwa.guides.iosChrome.detail3",
      },
    ],
  },
  "ios-other": {
    toolbar: "bottom",
    menuIcon: "share",
    menuName: "Share",
    menuStyle: "sheet",
    menuItems: iosShareItems,
    target: "pwa.menu.addToHomeScreen",
    confirm: {
      title: "pwa.menu.addToHomeScreen",
      action: "pwa.confirm.add",
      style: "ios",
    },
    steps: [
      {
        text: "pwa.guides.iosOther.text1",
        detail: "pwa.guides.iosOther.detail1",
      },
      { text: "pwa.guides.iosOther.text2" },
      {
        text: "pwa.guides.iosOther.text3",
        detail: "pwa.guides.iosOther.detail3",
      },
    ],
  },
  "android-chrome": {
    toolbar: "top",
    menuIcon: "kebab",
    menuName: "⋮",
    menuStyle: "dropdown",
    menuItems: androidMenuItems,
    target: "pwa.menu.addToHomeScreenLower",
    confirm: {
      title: "pwa.menu.installApp",
      action: "pwa.confirm.install",
      style: "android",
    },
    steps: [
      {
        text: "pwa.guides.androidChrome.text1",
        detail: "pwa.guides.androidChrome.detail1",
      },
      {
        text: "pwa.guides.androidChrome.text2",
        detail: "pwa.guides.androidChrome.detail2",
      },
      {
        text: "pwa.guides.androidChrome.text3",
        detail: "pwa.guides.androidChrome.detail3",
      },
    ],
  },
  "android-samsung": {
    toolbar: "bottom",
    menuIcon: "burger",
    menuName: "≡",
    menuStyle: "sheet",
    menuItems: [
      "pwa.menu.bookmarks",
      "pwa.menu.history",
      "pwa.menu.addPageTo",
      "pwa.menu.settings",
    ],
    target: "pwa.menu.addPageTo",
    confirm: {
      title: "pwa.menu.addToHomeScreenLower",
      action: "pwa.confirm.add",
      style: "android",
    },
    steps: [
      { text: "pwa.guides.androidSamsung.text1" },
      { text: "pwa.guides.androidSamsung.text2" },
      {
        text: "pwa.guides.androidSamsung.text3",
        detail: "pwa.guides.androidSamsung.detail3",
      },
    ],
  },
  "android-firefox": {
    toolbar: "top",
    menuIcon: "kebab",
    menuName: "⋮",
    menuStyle: "dropdown",
    menuItems: [
      "pwa.menu.newTab",
      "pwa.menu.history",
      "pwa.menu.bookmarks",
      "pwa.menu.addAppToHomeScreen",
      "pwa.menu.settings",
    ],
    target: "pwa.menu.addAppToHomeScreen",
    confirm: {
      title: "pwa.menu.addToHomeScreenLower",
      action: "pwa.confirm.add",
      style: "android",
    },
    steps: [
      { text: "pwa.guides.androidFirefox.text1" },
      { text: "pwa.guides.androidFirefox.text2" },
      {
        text: "pwa.guides.androidFirefox.text3",
        detail: "pwa.guides.androidFirefox.detail3",
      },
    ],
  },
  "android-other": {
    toolbar: "top",
    menuIcon: "kebab",
    menuName: "⋮",
    menuStyle: "dropdown",
    menuItems: androidMenuItems,
    target: "pwa.menu.addToHomeScreenLower",
    confirm: {
      title: "pwa.menu.addToHomeScreenLower",
      action: "pwa.confirm.add",
      style: "android",
    },
    steps: [
      {
        text: "pwa.guides.androidOther.text1",
        detail: "pwa.guides.androidOther.detail1",
      },
      {
        text: "pwa.guides.androidOther.text2",
        detail: "pwa.guides.androidOther.detail2",
      },
      {
        text: "pwa.guides.androidOther.text3",
        detail: "pwa.guides.androidOther.detail3",
      },
    ],
  },
};

export function installGuideFor(platform: InstallPlatform): InstallGuide {
  // Desktop visitors (e.g. the More menu on a narrow window) see the iPhone flow.
  return platform === "desktop" ? guides["ios-safari"] : guides[platform];
}
