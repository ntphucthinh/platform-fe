import { useState } from "react";
import {
  Box,
  Typography,
  Card,
  Chip,
  Avatar,
  TextField,
  InputAdornment,
  Button,
  Tooltip,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import { useNavigate } from "react-router-dom";
import { HeaderTitle } from "@/components/ui/header/headerTitle";
import { tableSx } from "@/components/ui/table/tableStyles";
import { MOCK_USERS } from "@/constants/user";
import type { IUserItem } from "@/types/pages/users/user";
import { DeleteConfirmDialog } from "@/components/common/deleteConfirmDialog";

function CustomNoRowsOverlay() {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100%",
        py: 3,
        px: 2,
        textAlign: "center",
      }}
    >
      <Typography variant="body1" sx={{ fontWeight: 600, color: "text.primary" }}>
        No users found
      </Typography>
      <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.5 }}>
        Try searching with a different keyword.
      </Typography>
    </Box>
  );
}

export function UsersList() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [users, setUsers] = useState<IUserItem[]>(MOCK_USERS);
  const [userToDelete, setUserToDelete] = useState<IUserItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const handleDeleteClick = (user: IUserItem) => {
    setUserToDelete(user);
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    setIsDeleting(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 400));
      setUsers((prev) => prev.filter((u) => u.id !== userToDelete.id));
      setUserToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const getStatusChip = (status: IUserItem["status"]) => {
    switch (status) {
      case "Active":
        return (
          <Chip
            label="Active"
            size="small"
            sx={(theme) => ({
              bgcolor: alpha(theme.palette.success.main, 0.14),
              color:
                theme.palette.mode === "dark"
                  ? theme.palette.success.light
                  : "#15803D",
              fontWeight: 600,
              fontSize: "12px",
              height: "24px",
              borderRadius: "12px",
              border: "none",
              px: 0.5,
            })}
          />
        );
      case "Inactive":
        return (
          <Chip
            label="Inactive"
            size="small"
            sx={{
              bgcolor: "action.hover",
              color: "text.secondary",
              fontWeight: 600,
              fontSize: "12px",
              height: "24px",
              borderRadius: "12px",
              border: "none",
              px: 0.5,
            }}
          />
        );
      case "Pending":
        return (
          <Chip
            label="Pending"
            size="small"
            sx={(theme) => ({
              bgcolor: alpha(theme.palette.warning.main, 0.16),
              color:
                theme.palette.mode === "dark"
                  ? theme.palette.warning.light
                  : "#B45309",
              fontWeight: 600,
              fontSize: "12px",
              height: "24px",
              borderRadius: "12px",
              border: "none",
              px: 0.5,
            })}
          />
        );
    }
  };

  const getRoleChip = (role: IUserItem["role"]) => {
    switch (role) {
      case "Administrator":
        return (
          <Chip
            label="Administrator"
            size="small"
            variant="outlined"
            sx={(theme) => ({
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              color:
                theme.palette.mode === "dark"
                  ? theme.palette.primary.light
                  : "#1D4ED8",
              borderColor: alpha(theme.palette.primary.main, 0.3),
              fontWeight: 600,
              fontSize: "12px",
              height: "26px",
              borderRadius: "13px",
              px: 0.5,
            })}
          />
        );
      case "Manager":
        return (
          <Chip
            label="Manager"
            size="small"
            variant="outlined"
            sx={(theme) => ({
              bgcolor: alpha(theme.palette.secondary.main, 0.1),
              color:
                theme.palette.mode === "dark"
                  ? theme.palette.secondary.light
                  : "#6D28D9",
              borderColor: alpha(theme.palette.secondary.main, 0.3),
              fontWeight: 600,
              fontSize: "12px",
              height: "26px",
              borderRadius: "13px",
              px: 0.5,
            })}
          />
        );
      case "User":
        return (
          <Chip
            label="User"
            size="small"
            variant="outlined"
            sx={{
              bgcolor: "background.default",
              color: "text.secondary",
              borderColor: "divider",
              fontWeight: 500,
              fontSize: "12px",
              height: "26px",
              borderRadius: "13px",
              px: 0.5,
            }}
          />
        );
    }
  };

  const getInitials = (name: string) => {
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const columns: GridColDef<IUserItem>[] = [
    {
      field: "user",
      headerName: "User",
      flex: 2,
      minWidth: 220,
      sortable: false,
      valueGetter: (_value, row) => row.name,
      renderCell: ({ row }) => (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            width: "100%",
            minWidth: 0,
          }}
        >
          <Avatar
            sx={{
              width: 34,
              height: 34,
              bgcolor: "primary.main",
              fontSize: "0.8125rem",
              fontWeight: 600,
              flexShrink: 0,
              lineHeight: 1,
            }}
          >
            {getInitials(row.name)}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              noWrap
              sx={{
                fontWeight: 600,
                color: "text.primary",
                fontSize: "13.5px",
                lineHeight: 1.4,
                display: "block",
              }}
            >
              {row.name}
            </Typography>
            <Typography
              noWrap
              sx={{
                color: "text.secondary",
                fontSize: "12px",
                lineHeight: 1.35,
                display: "block",
                mt: "1px",
              }}
            >
              {row.email}
            </Typography>
          </Box>
        </Box>
      ),
    },
    {
      field: "role",
      headerName: "Role",
      flex: 0.95,
      minWidth: 130,
      renderCell: ({ value }) => getRoleChip(value as IUserItem["role"]),
    },
    {
      field: "status",
      headerName: "Status",
      flex: 0.8,
      minWidth: 110,
      renderCell: ({ value }) => getStatusChip(value as IUserItem["status"]),
    },
    {
      field: "createdAt",
      headerName: "Created At",
      flex: 0.85,
      minWidth: 120,
      renderCell: ({ value }) => (
        <Typography
          sx={{
            fontSize: "13px",
            color: "text.secondary",
            fontWeight: 400,
          }}
        >
          {value as string}
        </Typography>
      ),
    },
    {
      field: "actions",
      headerName: "",
      width: 104,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      align: "center",
      headerAlign: "center",
      renderCell: ({ row }) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Tooltip title="Edit user">
            <Button
              variant="contained"
              color="info"
              aria-label="Edit user"
              onClick={() => navigate(`/users/edit/${row.id}`)}
              sx={{
                minWidth: 0,
                width: 36,
                height: 36,
                p: 0,
                borderRadius: "8px",
              }}
            >
              <EditOutlinedIcon sx={{ fontSize: 18, color: "inherit" }} />
            </Button>
          </Tooltip>

          <Tooltip title="Delete user">
            <Button
              variant="contained"
              color="error"
              aria-label="Delete user"
              onClick={() => handleDeleteClick(row)}
              sx={{
                minWidth: 0,
                width: 36,
                height: 36,
                p: 0,
                borderRadius: "8px",
              }}
            >
              <DeleteOutlinedIcon sx={{ fontSize: 18, color: "inherit" }} />
            </Button>
          </Tooltip>
        </Box>
      ),
    },
  ];

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 1.5, sm: 2 } }}>
      <HeaderTitle>User List</HeaderTitle>

      <Card
        elevation={0}
        sx={{
          p: { xs: 1.25, sm: 1.5 },
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 1.5,
          borderRadius: "12px",
          border: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
        }}
      >
        <TextField
          placeholder="Search users..."
          size="small"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon
                    fontSize="small"
                    sx={{ color: "text.secondary" }}
                  />
                </InputAdornment>
              ),
            },
          }}
          sx={{
            width: { xs: "100%", sm: 320 },
            "& .MuiOutlinedInput-root": {
              height: 40,
              borderRadius: "8px",
              bgcolor: "background.default",
              fontSize: "0.875rem",
            },
          }}
        />
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => navigate("/users/create")}
          sx={{
            width: { xs: "100%", sm: "auto" },
            minHeight: 40,
            borderRadius: "8px",
            textTransform: "none",
            fontWeight: 600,
            boxShadow: "none",
          }}
        >
          Add User
        </Button>
      </Card>

      <Card
        elevation={0}
        sx={{
          width: "100%",
          bgcolor: "background.paper",
          borderRadius: "12px",
          border: "1px solid",
          borderColor: "divider",
          boxShadow: "none",
          overflow: "hidden",
        }}
      >
        <DataGrid
          rows={filteredUsers}
          columns={columns}
          pageSizeOptions={[5, 10, 25]}
          initialState={{
            pagination: { paginationModel: { pageSize: 5, page: 0 } },
          }}
          rowHeight={64}
          columnHeaderHeight={48}
          autoHeight
          disableColumnMenu
          disableColumnSelector
          disableDensitySelector
          disableRowSelectionOnClick
          slots={{
            noRowsOverlay: CustomNoRowsOverlay,
          }}
          sx={tableSx}
        />
      </Card>

      <DeleteConfirmDialog
        open={Boolean(userToDelete)}
        title="Delete User"
        message="Are you sure you want to delete this user? This action cannot be undone."
        loading={isDeleting}
        onClose={() => setUserToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </Box>
  );
}

export default UsersList;
