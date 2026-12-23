import { Refine } from "@refinedev/core";
import routerProvider from "@refinedev/react-router";
import {
  BrowserRouter,
  Route,
  Routes,
  Outlet,
  Navigate,
  useLocation,
} from "react-router-dom";
import { CustomThemeProvider } from "@/components/theme/theme";
import { HeaderTitleProvider } from "@/components/ui/header/headerTitle";
import { AdminLayout } from "@/components/ui/layout/adminLayout";
import { isAuthenticated } from "@/utils/auth";
import { Login } from "@/pages/auth/login";
import { DashboardPage } from "@/pages/admin/dashboard/index";
import { UsersList } from "@/pages/users/list";
import { UsersCreate } from "@/pages/users/create";
import { UsersEdit } from "@/pages/users/edit";
import { UsersSetting } from "@/pages/users/setting";
import { HomestayListingPage } from "@/pages/homestay/listing";
import { HomestayDetailPage } from "@/pages/homestay/detail";
import { AdminHomestayPage } from "@/pages/admin/homestay/index";
import { ItineraryListPage } from "@/pages/admin/itineraries/index";
import { ItineraryDetailPage } from "@/pages/admin/itineraries/detail";
import { ItineraryCreatePage } from "@/pages/admin/itineraries/create";
import { ItineraryEditPage } from "@/pages/admin/itineraries/edit";
import { TravelMemoryListPage } from "@/pages/admin/travel-memories/index";
import { TravelMemoryCreatePage } from "@/pages/admin/travel-memories/create";
import { TravelMemoryDetailPage } from "@/pages/admin/travel-memories/detail";
import { TravelMemoryEditPage } from "@/pages/admin/travel-memories/edit";
import { TravelMapPage } from "@/pages/admin/travel-map/index";
import { TravelMapDetailPage } from "@/pages/admin/travel-map/detail";
import { FinancePage } from "@/pages/admin/finance/index";
import { resources } from "@/router/resources";
import { authProvider } from "@/providers/authProvider";
import {
  ErrorComponent,
  RefineSnackbarProvider,
} from "@refinedev/mui";
import { useAppNotificationProvider } from "@/providers/notificationProvider";
import { TOAST_AUTO_HIDE_DURATION_MS } from "@/components/ui/toast/swipeableToast";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { viVN } from "@mui/x-date-pickers/locales";
import "dayjs/locale/vi";
import { dataProvider } from "@/providers/dataProvider";

interface AdminAuthGuardProps {
  children: React.ReactNode;
}

function AdminAuthGuard({ children }: AdminAuthGuardProps) {
  const location = useLocation();

  if (!isAuthenticated()) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}

function LoginRedirect() {
  const location = useLocation();
  return <Navigate to="/admin/login" state={location.state} replace />;
}

export function AppProvider() {
  return (
    <CustomThemeProvider>
      <RefineSnackbarProvider
        autoHideDuration={TOAST_AUTO_HIDE_DURATION_MS}
        maxSnack={3}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <LocalizationProvider
          dateAdapter={AdapterDayjs}
          adapterLocale="vi"
          localeText={
            viVN.components.MuiLocalizationProvider.defaultProps.localeText
          }
        >
          <HeaderTitleProvider>
            <BrowserRouter>
              <Refine
                routerProvider={routerProvider}
                dataProvider={dataProvider}
                authProvider={authProvider}
                notificationProvider={useAppNotificationProvider}
                options={{
                  syncWithLocation: true,
                  warnWhenUnsavedChanges: false,
                  projectId: "platform-fe",
                }}
                resources={resources}
              >
              <Routes>
                {/* Public Website Routes — Root '/' is the public main discovery page */}
                <Route path="/" element={<HomestayListingPage />} />
                <Route path="/homestay" element={<HomestayListingPage />} />
                <Route path="/homestay/:id" element={<HomestayDetailPage />} />

                {/* Admin Authentication Route */}
                <Route path="/admin/login" element={<Login />} />
                <Route path="/login" element={<LoginRedirect />} />

                {/* Protected Admin Dashboard & Management Routes */}

                <Route
                  element={
                    <AdminAuthGuard>
                      <AdminLayout>
                        <Outlet />
                      </AdminLayout>
                    </AdminAuthGuard>
                  }
                >
                  {/* Admin */}
                  <Route path="admin">
                    <Route
                      index
                      element={<Navigate to="/admin/dashboard" replace />}
                    />

                    <Route path="dashboard" element={<DashboardPage />} />

                    <Route path="homestay" element={<AdminHomestayPage />} />

                    {/* Itineraries */}
                    <Route path="itineraries">
                      <Route index element={<ItineraryListPage />} />
                      <Route path="create" element={<ItineraryCreatePage />} />
                      <Route path=":id" element={<ItineraryDetailPage />} />
                      <Route
                        path=":id/detail"
                        element={<ItineraryDetailPage />}
                      />
                      <Route
                        path=":id/preview"
                        element={<ItineraryDetailPage />}
                      />
                      <Route path=":id/edit" element={<ItineraryEditPage />} />
                    </Route>

                    {/* Travel Memories */}
                    <Route path="travel-memories">
                      <Route index element={<TravelMemoryListPage />} />
                      <Route
                        path="create"
                        element={<TravelMemoryCreatePage />}
                      />
                      <Route path=":id" element={<TravelMemoryDetailPage />} />
                      <Route
                        path=":id/edit"
                        element={<TravelMemoryEditPage />}
                      />
                    </Route>

                    {/* Travel Map */}
                    <Route path="travel-map">
                      <Route index element={<TravelMapPage />} />
                      <Route path=":id" element={<TravelMapDetailPage />} />
                    </Route>

                    {/* Personal Finance (Independent Module) */}
                    <Route path="finance" element={<FinancePage />} />
                  </Route>

                  {/* Users */}
                  <Route path="users">
                    <Route
                      index
                      element={<Navigate to="/users/list" replace />}
                    />
                    <Route path="list" element={<UsersList />} />
                    <Route path="create" element={<UsersCreate />} />
                    <Route path="edit/:id" element={<UsersEdit />} />
                    <Route path="setting" element={<UsersSetting />} />
                  </Route>

                  {/* Not Found */}
                  <Route path="*" element={<ErrorComponent />} />
                </Route>
              </Routes>
            </Refine>
          </BrowserRouter>
        </HeaderTitleProvider>
      </LocalizationProvider>
    </RefineSnackbarProvider>
  </CustomThemeProvider>
);
}
