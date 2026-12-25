import { Redirect, Route, Switch } from "wouter";
import DashboardLayout from "./DashboardLayout";
import Dashboard from "@/pages/Dashboard";
import DashboardContent from "@/pages/DashboardContent";
import DashboardBlogs from "@/pages/DashboardBlogs";
import DashboardBlogCategories from "@/pages/DashboardBlogCategories";
import DashboardProducts from "@/pages/DashboardProducts";
import DashboardGallery from "@/pages/DashboardGallery";
import DashboardBlogComments from "@/pages/DashboardBlogComments";
import DashboardMedia from "@/pages/DashboardMedia";
import DashboardSettings from "@/pages/DashboardSettings";
import DashboardContactMessages from "@/pages/DashboardContactMessages";
import DashboardNewsletter from "@/pages/DashboardNewsletter";
import DashboardUsers from "@/pages/DashboardUsers";
import DashboardPreLaunchReservations from "@/pages/DashboardPreLaunchReservations";
import DashboardWorldCupCampaign from "@/pages/DashboardWorldCupCampaign";
import DashboardCampaigns from "@/pages/DashboardCampaigns";
import DashboardYalda from "@/pages/DashboardYalda";
import DashboardCommunityResponses from "@/pages/DashboardCommunityResponses";
import DashboardBlogEditor from "@/pages/DashboardBlogEditor";
import { useAuth } from "@/lib/auth";
import { useUserRole } from "@/hooks/useUserRole";
import { useRef } from "react";
import { toast } from "sonner";
import FullPageLoader from "./FullPageLoader";
import { useTranslation } from "react-i18next";

export default function DashboardShell() {
  const { t } = useTranslation();

  const { user, isSignedIn, isLoaded } = useAuth();

  const { data, isLoading } = useUserRole({
    enabled: isSignedIn && !user?.role,
  });
  const role = user?.role ?? data?.role;
  const hasShownToast = useRef(false);

  if (!isLoaded) {
    return <FullPageLoader />;
  }
  if (!isSignedIn) {
    return <Redirect to="/login" />;
  }
  if (isLoading && !role) {
    return <FullPageLoader />;
  }
  if (role && role !== "admin") {
    if (!hasShownToast.current) {
      hasShownToast.current = true;
      toast.error(t("login_page.adminRequired", "Admin access required"));
    }
    return <Redirect to="/login" />;
  }

  return (
    <DashboardLayout>
      <Switch>
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/dashboard/campaigns" component={DashboardCampaigns} />
        <Route path="/dashboard/yalda" component={DashboardYalda} />
        <Route path="/dashboard/content" component={DashboardContent} />
        <Route
          path="/dashboard/contact-messages"
          component={DashboardContactMessages}
        />
        <Route path="/dashboard/users" component={DashboardUsers} />
        <Route path="/dashboard/products" component={DashboardProducts} />
        <Route
          path="/dashboard/pre-launch-reservations"
          component={DashboardPreLaunchReservations}
        />
        <Route
          path="/dashboard/world-cup-campaign"
          component={DashboardWorldCupCampaign}
        />
        <Route
          path="/dashboard/rayhana-table"
          component={DashboardCommunityResponses}
        />
        <Route path="/dashboard/blogs/new" component={DashboardBlogEditor} />
        <Route path="/dashboard/blogs/:id/edit" component={DashboardBlogEditor} />
        <Route path="/dashboard/blog-categories" component={DashboardBlogCategories} />
        <Route path="/dashboard/blogs" component={DashboardBlogs} />
        <Route path="/dashboard/comments" component={DashboardBlogComments} />
        <Route path="/dashboard/media" component={DashboardMedia} />
        <Route path="/dashboard/settings" component={DashboardSettings} />
        <Route path="/dashboard/gallery" component={DashboardGallery} />
        <Route path="/dashboard/newsletter" component={DashboardNewsletter} />
      </Switch>
    </DashboardLayout>
  );
}
