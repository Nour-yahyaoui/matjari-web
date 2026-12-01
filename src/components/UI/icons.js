// src/components/UI/icons.js
// Logical icon names -> actix-icons SVG strings (Lucide/Feather artwork,
// bundled ISC/MIT attribution retained in the package).
// Each module is tree-shakeable: only the icons we use ship to the bundle.

import house from "actix-icons/icon/house";
import laptop from "actix-icons/icon/laptop";
import boxes from "actix-icons/icon/boxes";
import shoppingCart from "actix-icons/icon/shopping-cart";
import shoppingCartPlus from "actix-icons/icon/shopping-cart-plus";
import shoppingCartMinus from "actix-icons/icon/shopping-cart-minus";
import clipboardList from "actix-icons/icon/clipboard-list";
import wallet from "actix-icons/icon/wallet";
import users from "actix-icons/icon/users";
import user from "actix-icons/icon/user";
import userPlus from "actix-icons/icon/user-plus";
import fileText from "actix-icons/icon/file-text";
import store from "actix-icons/icon/store";
import barcode from "actix-icons/icon/barcode";
import search from "actix-icons/icon/search";
import plus from "actix-icons/icon/plus";
import trash from "actix-icons/icon/trash";
import pencil from "actix-icons/icon/pencil";
import x from "actix-icons/icon/x";
import check from "actix-icons/icon/check";
import chevronRight from "actix-icons/icon/chevron-right";
import chevronLeft from "actix-icons/icon/chevron-left";
import sun from "actix-icons/icon/sun";
import moon from "actix-icons/icon/moon";
import eye from "actix-icons/icon/eye";
import eyeOff from "actix-icons/icon/eye-off";
import key from "actix-icons/icon/key";
import bolt from "actix-icons/icon/bolt";
import mail from "actix-icons/icon/mail";
import alertTriangle from "actix-icons/icon/triangle-exclamation-point";
import rotateCcw from "actix-icons/icon/rotate-ccw";
import list from "actix-icons/icon/list";
import banknote from "actix-icons/icon/banknote";
import circleDollar from "actix-icons/icon/circle-dollar-sign";
import truck from "actix-icons/icon/truck";
import box from "actix-icons/icon/box";
import dollarSign from "actix-icons/icon/dollar-sign";
import arrowRight from "actix-icons/icon/arrow-right";
import arrowLeft from "actix-icons/icon/arrow-left";
import arrowLeftRight from "actix-icons/icon/arrow-left-right";
import messageCircle from "actix-icons/icon/message-circle";
import userCog from "actix-icons/icon/user-cog";
import logOut from "actix-icons/icon/log-out";
import logIn from "actix-icons/icon/log-in";
import rocket from "actix-icons/icon/rocket";
import crown from "actix-icons/icon/crown";
import shield from "actix-icons/icon/shield";
import download from "actix-icons/icon/download";
import chartBar from "actix-icons/icon/chart-bar";
import chartLine from "actix-icons/icon/chart-line";
import trophy from "actix-icons/icon/trophy";
import calendar from "actix-icons/icon/calendar";
import microchip from "actix-icons/icon/microchip";
import loader from "actix-icons/icon/loader-circle";
import menu from "actix-icons/icon/menu";
import packageIcon from "actix-icons/icon/package";
import receipt from "actix-icons/icon/receipt-text";
import info from "actix-icons/icon/info";
import lock from "actix-icons/icon/lock";
import mapPin from "actix-icons/icon/map-pin";
import phone from "actix-icons/icon/phone";
import tag from "actix-icons/icon/tag";
import minus from "actix-icons/icon/minus";
import circleCheck from "actix-icons/icon/circle-check";
import activity from "actix-icons/icon/activity";
import trendingUp from "actix-icons/icon/trending-up";
import trendingDown from "actix-icons/icon/trending-down";
import percent from "actix-icons/icon/percent";
import scale from "actix-icons/icon/scale";
import settings from "actix-icons/icon/settings";
import sliders from "actix-icons/icon/sliders-horizontal";
import layoutDashboard from "actix-icons/icon/layout-dashboard";
import inbox from "actix-icons/icon/inbox";
import archive from "actix-icons/icon/archive";
import hash from "actix-icons/icon/hash";
import watch from "actix-icons/icon/watch";
import handCoins from "actix-icons/icon/hand-coins";
import walletCards from "actix-icons/icon/wallet-cards";
import creditCard from "actix-icons/icon/credit-card";

export const ICONS = {
  // navigation
  dashboard: layoutDashboard,
  house: house,
  laptop: laptop,
  boxes: boxes,
  stock: boxes,
  sales: shoppingCart,
  cart: shoppingCart,
  cartPlus: shoppingCartPlus,
  cartMinus: shoppingCartMinus,
  orders: clipboardList,
  clipboard: clipboardList,
  debts: wallet,
  wallet: wallet,
  walletCards: walletCards,
  employees: users,
  users: users,
  user: user,
  userPlus: userPlus,
  financials: fileText,
  fileText: fileText,
  fileInvoice: receipt,
  receipt: receipt,
  stores: store,
  store: store,
  settings: settings,
  sliders: sliders,
  layout: layoutDashboard,

  // actions
  plus: plus,
  trash: trash,
  pencil: pencil,
  edit: pencil,
  x: x,
  close: x,
  check: check,
  checkCircle: circleCheck,
  chevronRight: chevronRight,
  chevronLeft: chevronLeft,
  search: search,
  barcode: barcode,
  menu: menu,
  sun: sun,
  moon: moon,
  eye: eye,
  eyeOff: eyeOff,
  key: key,
  bolt: bolt,
  alert: alertTriangle,
  rotateCcw: rotateCcw,
  refresh: rotateCcw,
  list: list,
  inbox: inbox,
  archive: archive,

  // money & data
  money: banknote,
  banknote: banknote,
  circleDollar: circleDollar,
  dollar: dollarSign,
  handCoins: handCoins,
  "hand-coins": handCoins,
  creditCard: creditCard,
  truck: truck,
  box: box,
  package: packageIcon,
  tag: tag,
  minus: minus,

  // misc
  rocket: rocket,
  crown: crown,
  shield: shield,
  lock: lock,
  download: download,
  chartBar: chartBar,
  "chart-bar": chartBar,
  chartLine: chartLine,
  activity: activity,
  trendingUp: trendingUp,
  trendingDown: trendingDown,
  percent: percent,
  scale: scale,
  trophy: trophy,
  calendar: calendar,
  microchip: microchip,
  loader: loader,
  spinner: loader,
  info: info,
  mapPin: mapPin,
  phone: phone,
  logout: logOut,
  login: logIn,
  arrowRight: arrowRight,
  arrowLeft: arrowLeft,
  swap: arrowLeftRight,
  swapHorizontal: arrowLeftRight,
  messageCircle: messageCircle,
  mail: mail,
  chartSimple: chartBar,
  userTie: userCog,
  hash: hash,
  watch: watch,
};

export const getIcon = (name) => ICONS[name] || null;
