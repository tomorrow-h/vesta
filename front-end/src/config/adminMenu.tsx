import type { ComponentType } from "react";
import {
  PieChartIcon,
  PageIcon,
  ListIcon,
  BoxIcon,
  TableIcon,
  ChatIcon,
  UsersIcon,
} from "@/admin/tailadmin/icons";
import { ROUTES } from "../routes/paths";

export interface AdminMenuItem {
  key: string;
  path: string;
}
export interface AdminMenuGroup {
  key: string;
  icon: ComponentType<{ className?: string }>;
  items: AdminMenuItem[];
}

export const ADMIN_MENU: AdminMenuGroup[] = [
  {
    key: "dashboard",
    icon: PieChartIcon,
    items: [
      { key: "analytics", path: ROUTES.ADMIN },
      { key: "salesHistory", path: ROUTES.ADMIN_SALES_HISTORY },
    ],
  },
  {
    key: "websiteManagement",
    icon: PageIcon,
    items: [
      { key: "homepage", path: ROUTES.ADMIN_HOME },
      { key: "about", path: ROUTES.ADMIN_ABOUT },
      { key: "contact", path: ROUTES.ADMIN_CONTACT },
    ],
  },
  {
    key: "businessManagement",
    icon: ListIcon,
    items: [
      { key: "orders", path: ROUTES.ADMIN_ORDERS },
      { key: "carts", path: ROUTES.ADMIN_CARTS },
    ],
  },
  {
    key: "productManagement",
    icon: BoxIcon,
    items: [
      { key: "categories", path: ROUTES.ADMIN_CATEGORIES },
      { key: "products", path: ROUTES.ADMIN_PRODUCTS },
    ],
  },
  {
    key: "newsManagement",
    icon: TableIcon,
    items: [
      { key: "newsCategories", path: ROUTES.ADMIN_NEWS_CATEGORIES },
      { key: "news", path: ROUTES.ADMIN_NEWS },
    ],
  },
  {
    key: "customerInteraction",
    icon: ChatIcon,
    items: [
      { key: "comments", path: ROUTES.ADMIN_COMMENTS },
      { key: "questions", path: ROUTES.ADMIN_QUESTIONS },
    ],
  },
  {
    key: "systemManagement",
    icon: UsersIcon,
    items: [{ key: "users", path: ROUTES.ADMIN_USERS }],
  },
];

export const adminNavItems = ADMIN_MENU.flatMap((group) => group.items);
