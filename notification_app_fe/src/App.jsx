import { useEffect, useMemo, useState } from "react";
import axios from "axios";

import {
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  Box,
  AppBar,
  Toolbar,
  TextField,
  Pagination,
  Button,
  CircularProgress,
  Alert,
} from "@mui/material";

import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import WorkIcon from "@mui/icons-material/Work";
import EventIcon from "@mui/icons-material/Event";
import AssessmentIcon from "@mui/icons-material/Assessment";
import SearchIcon from "@mui/icons-material/Search";
import ErrorIcon from "@mui/icons-material/Error";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

const getColor = (type) => {
  if (type === "Placement") return "#10b981";      // Green
  if (type === "Result") return "#3b82f6";         // Blue
  if (type === "Internal") return "#a855f7";       // Purple
  return "#f59e0b";                                 // Orange (default)
};

// Configure axios to accept requests from backend
const apiClient = axios.create({
  baseURL: "http://localhost:5000",
  timeout: 8000,
  headers: {
    "Content-Type": "application/json",
    "Accept": "application/json",
  }
});

function App() {
  const [data, setData] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  const ITEMS_PER_PAGE = 6;

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        setSuccessMessage("");

        console.log("🔄 Fetching from: http://localhost:5000/api/notifications/top");

        // Try with axios client
        const response = await apiClient.get("/api/notifications/top");

        console.log("✅ Response received:", response.data);
        console.log("📊 Data type:", Array.isArray(response.data) ? "Array" : "Not an array");
        console.log("📈 Item count:", response.data?.length || 0);

        if (response.data && Array.isArray(response.data)) {
          if (response.data.length === 0) {
            setError("Backend returned empty array. Please add data to your database.");
            setData([]);
          } else {
            // Validate data structure
            const validData = response.data.filter((item) => {
              const hasRequiredFields = item.ID && item.Message && item.Type && item.Timestamp;
              if (!hasRequiredFields) {
                console.warn("⚠️ Item missing fields:", item);
              }
              return hasRequiredFields;
            });

            console.log(`✅ Valid items: ${validData.length}/${response.data.length}`);

            if (validData.length > 0) {
              setData(validData);
              setSuccessMessage(`✅ Successfully loaded ${validData.length} notifications`);
            } else {
              setError(
                "Data format issue: Items must have ID, Message, Type, and Timestamp fields"
              );
              setData([]);
            }
          }
        } else {
          setError("Backend did not return an array. Check API endpoint.");
          setData([]);
        }
      } catch (err) {
        console.error("❌ Error details:", {
          message: err.message,
          code: err.code,
          response: err.response?.status,
          data: err.response?.data,
        });

        let errorMsg = "Connection Error: ";

        if (err.code === "ECONNABORTED") {
          errorMsg += "Request timeout (8s) - Backend might be slow";
        } else if (err.code === "ECONNREFUSED") {
          errorMsg += "Connection refused - Is backend running on http://localhost:5000?";
        } else if (err.message === "Network Error") {
          errorMsg += "Network error - Check if backend URL is correct";
        } else if (err.response?.status === 404) {
          errorMsg += `Endpoint not found (404) - Check if /api/notifications/top exists`;
        } else if (err.response?.status === 500) {
          errorMsg += `Server error (500) - Check backend logs`;
        } else if (err.response?.status === 403) {
          errorMsg += `CORS error (403) - Enable CORS in backend`;
        } else {
          errorMsg += err.message;
        }

        setError(errorMsg);
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filtered = useMemo(() => {
    return data
      .filter((n) => (filter === "All" ? true : n.Type === filter))
      .filter((n) =>
        n.Message.toLowerCase().includes(search.toLowerCase())
      );
  }, [data, filter, search]);

  const paginated = useMemo(() => {
    const start = (page - 1) * ITEMS_PER_PAGE;
    return filtered.slice(start, start + ITEMS_PER_PAGE);
  }, [filtered, page]);

  const pageCount = Math.ceil(filtered.length / ITEMS_PER_PAGE);

  const stats = {
    total: data.length,
    placement: data.filter((n) => n.Type === "Placement").length,
    result: data.filter((n) => n.Type === "Result").length,
    internal: data.filter((n) => n.Type === "Internal").length,
  };

  if (loading) {
    return (
      <Box
        sx={{
          background: "#0f172a",
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 2,
        }}
      >
        <CircularProgress sx={{ color: "#38bdf8" }} size={50} />
        <Typography sx={{ color: "#94a3b8" }}>
          Connecting to backend...
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ background: "#0f172a", minHeight: "100vh" }}>
      {/* NAVBAR */}
      <AppBar
        position="static"
        sx={{
          background: "#0f172a",
          borderBottom: "1px solid rgba(148, 163, 184, 0.1)",
          boxShadow: "none",
        }}
      >
        <Toolbar sx={{ py: 2 }}>
          <NotificationsActiveIcon sx={{ mr: 1.5, color: "#38bdf8" }} />
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              letterSpacing: "0.5px",
              color: "#f1f5f9",
            }}
          >
            Campus Notifications
          </Typography>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 8 }}>
        {/* SUCCESS MESSAGE */}
        {successMessage && (
          <Alert
            severity="success"
            icon={<CheckCircleIcon />}
            onClose={() => setSuccessMessage("")}
            sx={{
              mb: 4,
              borderRadius: "10px",
              backgroundColor: "rgba(16, 185, 129, 0.1)",
              borderLeft: "4px solid #10b981",
              color: "#86efac",
            }}
          >
            {successMessage}
          </Alert>
        )}

        {/* ERROR MESSAGE */}
        {error && (
          <Alert
            severity="error"
            icon={<ErrorIcon />}
            onClose={() => setError(null)}
            sx={{
              mb: 4,
              borderRadius: "10px",
              backgroundColor: "rgba(239, 68, 68, 0.1)",
              borderLeft: "4px solid #ef4444",
              color: "#fca5a5",
            }}
          >
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                {error}
              </Typography>
              <Typography variant="caption" sx={{ display: "block", mb: 1 }}>
                Backend: <code style={{ color: "#cbd5e1" }}>http://localhost:5000/api/notifications/top</code>
              </Typography>
              <Button
                size="small"
                variant="outlined"
                sx={{
                  mt: 1,
                  color: "#fca5a5",
                  borderColor: "#fca5a5",
                  "&:hover": {
                    borderColor: "#fca5a5",
                    backgroundColor: "rgba(239, 68, 68, 0.1)",
                  },
                }}
                onClick={() => window.location.reload()}
              >
                Retry
              </Button>
            </Box>
          </Alert>
        )}

        {/* HEADER SECTION */}
        {data.length > 0 && (
          <>
            <Box sx={{ mb: 10, textAlign: "center" }}>
              <Typography
                variant="h2"
                sx={{
                  fontWeight: 800,
                  letterSpacing: "-1.5px",
                  background:
                    "linear-gradient(135deg, #38bdf8 0%, #a78bfa 50%, #ec4899 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  mb: 2,
                }}
              >
                Dashboard
              </Typography>

              <Typography
                variant="body1"
                sx={{
                  color: "#94a3b8",
                  fontSize: "1.05rem",
                  letterSpacing: "0.3px",
                }}
              >
                Real-time campus notifications overview
              </Typography>
            </Box>

            {/* STATS SECTION */}
            <Grid
              container
              spacing={3}
              justifyContent="center"
              sx={{ mb: 10 }}
            >
              {[
                {
                  label: "Total",
                  value: stats.total,
                  icon: <NotificationsActiveIcon />,
                  color: "#38bdf8",
                },
                {
                  label: "Placement",
                  value: stats.placement,
                  icon: <WorkIcon />,
                  color: "#10b981",
                },
                {
                  label: "Result",
                  value: stats.result,
                  icon: <AssessmentIcon />,
                  color: "#3b82f6",
                },
                {
                  label: "Internal",
                  value: stats.internal,
                  icon: <EventIcon />,
                  color: "#a855f7",
                },
              ].map((item) => (
                <Grid item xs={6} sm={3} key={item.label}>
                  <Card
                    sx={{
                      p: 3,
                      borderRadius: "12px",
                      textAlign: "center",
                      background:
                        "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
                      border: "1px solid rgba(148, 163, 184, 0.15)",
                      color: "white",
                      transition: "all 0.3s ease",
                      "&:hover": {
                        borderColor: "rgba(148, 163, 184, 0.3)",
                        transform: "translateY(-4px)",
                      },
                      boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "center",
                        mb: 2,
                        color: item.color,
                        fontSize: "2rem",
                      }}
                    >
                      {item.icon}
                    </Box>

                    <Typography
                      variant="h4"
                      sx={{
                        fontWeight: 700,
                        color: "#f1f5f9",
                        mb: 1,
                      }}
                    >
                      {item.value}
                    </Typography>

                    <Typography
                      variant="caption"
                      sx={{
                        color: "#cbd5e1",
                        fontSize: "0.9rem",
                        fontWeight: 500,
                        letterSpacing: "0.5px",
                        textTransform: "uppercase",
                      }}
                    >
                      {item.label}
                    </Typography>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {/* SEARCH & FILTER SECTION */}
            <Box sx={{ mb: 8 }}>
              <Box sx={{ position: "relative", mb: 3 }}>
                <TextField
                  fullWidth
                  placeholder="Search notifications..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  variant="outlined"
                  InputProps={{
                    startAdornment: (
                      <SearchIcon
                        sx={{
                          mr: 1.5,
                          color: "#64748b",
                          fontSize: "1.3rem",
                        }}
                      />
                    ),
                  }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      background: "#1e293b",
                      color: "#f1f5f9",
                      borderColor: "rgba(148, 163, 184, 0.2)",
                      borderRadius: "10px",
                      transition: "all 0.3s ease",
                      paddingLeft: "12px",
                      "& fieldset": {
                        borderColor: "rgba(148, 163, 184, 0.2)",
                      },
                      "&:hover fieldset": {
                        borderColor: "rgba(148, 163, 184, 0.4)",
                      },
                      "&.Mui-focused fieldset": {
                        borderColor: "#38bdf8",
                        boxShadow: "0 0 0 3px rgba(56, 189, 248, 0.1)",
                      },
                    },
                    "& .MuiOutlinedInput-input::placeholder": {
                      color: "#64748b",
                      opacity: 1,
                    },
                  }}
                />
              </Box>

              <Box
                sx={{
                  display: "flex",
                  gap: 2,
                  flexWrap: "wrap",
                  alignItems: "center",
                }}
              >
                <Button
                  variant="contained"
                  size="small"
                  sx={{
                    background:
                      "linear-gradient(135deg, #9333ea 0%, #3b82f6 100%)",
                    borderRadius: "8px",
                    textTransform: "none",
                    px: 2.5,
                    py: 1,
                    fontWeight: 600,
                    fontSize: "0.9rem",
                    transition: "all 0.3s ease",
                    "&:hover": {
                      transform: "translateY(-2px)",
                      boxShadow: "0 8px 16px rgba(147, 51, 234, 0.3)",
                    },
                  }}
                  onClick={() => {
                    setSearch("");
                    setFilter("All");
                    setPage(1);
                  }}
                >
                  Reset Filters
                </Button>

                <Typography
                  variant="caption"
                  sx={{
                    color: "#94a3b8",
                    fontSize: "0.9rem",
                    fontWeight: 500,
                  }}
                >
                  {filtered.length} result{filtered.length !== 1 ? "s" : ""}{" "}
                  found
                </Typography>
              </Box>
            </Box>

            {/* FILTER CHIPS */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "flex-start",
                gap: 2,
                mb: 8,
                flexWrap: "wrap",
                pb: 3,
                borderBottom: "1px solid rgba(148, 163, 184, 0.1)",
              }}
            >
              {(() => {
                const types = ["All", ...new Set(data.map(n => n.Type))];
                return types.map((type) => (
                  <Chip
                    key={type}
                    label={`${type} (${
                      type === "All"
                        ? data.length
                        : data.filter((n) => n.Type === type).length
                    })`}
                    clickable
                    sx={{
                      px: 2.5,
                      py: 3,
                      fontWeight: 600,
                      fontSize: "0.95rem",
                      background:
                        filter === type
                          ? "linear-gradient(135deg, #3b82f6 0%, #9333ea 100%)"
                          : "#1e293b",
                      color: "white",
                      border:
                        filter === type
                          ? "none"
                          : "1px solid rgba(148, 163, 184, 0.2)",
                      transition: "all 0.3s ease",
                      cursor: "pointer",
                      "&:hover": {
                        borderColor: "rgba(148, 163, 184, 0.4)",
                        transform:
                          filter === type ? "scale(1.05)" : "translateY(-2px)",
                      },
                    }}
                    onClick={() => {
                      setFilter(type);
                      setPage(1);
                    }}
                  />
                ));
              })()}
            </Box>

            {/* CARDS GRID */}
            {filtered.length === 0 ? (
              <Box
                sx={{
                  textAlign: "center",
                  py: 8,
                  mb: 8,
                }}
              >
                <Typography
                  variant="h6"
                  sx={{
                    color: "#94a3b8",
                    mb: 1,
                  }}
                >
                  No notifications found
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: "#64748b",
                  }}
                >
                  Try adjusting your filters or search terms
                </Typography>
              </Box>
            ) : (
              <Grid
                container
                spacing={3.5}
                sx={{ mb: 8 }}
              >
                {paginated.map((n) => (
                  <Grid item xs={12} sm={6} md={4} key={n.ID}>
                    <Card
                      onClick={() =>
                        window.open(
                          `https://www.google.com/search?q=${encodeURIComponent(
                            n.Message
                          )}`,
                          "_blank"
                        )
                      }
                      sx={{
                        borderRadius: "12px",
                        background:
                          "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
                        color: "white",
                        minHeight: "200px",
                        p: 3,
                        cursor: "pointer",
                        transition:
                          "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                        border: "1px solid rgba(148, 163, 184, 0.15)",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        "&:hover": {
                          transform: "translateY(-8px)",
                          borderColor: "rgba(148, 163, 184, 0.3)",
                          boxShadow: "0 20px 40px rgba(0, 0, 0, 0.4)",
                        },
                      }}
                    >
                      <CardContent sx={{ p: 0, flex: 1 }}>
                        <Typography
                          variant="h6"
                          sx={{
                            fontWeight: 700,
                            fontSize: "1.1rem",
                            lineHeight: 1.4,
                            mb: 2.5,
                            color: "#f1f5f9",
                            letterSpacing: "0.3px",
                          }}
                        >
                          {n.Message}
                        </Typography>

                        <Box sx={{ display: "flex", gap: 1, mb: 3 }}>
                          <Chip
                            label={n.Type}
                            size="small"
                            sx={{
                              backgroundColor: getColor(n.Type),
                              color: "white",
                              fontWeight: 600,
                              fontSize: "0.8rem",
                              height: "26px",
                            }}
                          />
                        </Box>
                      </CardContent>

                      <Typography
                        variant="caption"
                        sx={{
                          color: "#94a3b8",
                          fontSize: "0.85rem",
                          fontWeight: 500,
                          letterSpacing: "0.3px",
                        }}
                      >
                        {n.Timestamp}
                      </Typography>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}

            {/* PAGINATION */}
            {pageCount > 1 && (
              <Box sx={{ display: "flex", justifyContent: "center", mt: 8 }}>
                <Pagination
                  count={pageCount}
                  page={page}
                  onChange={(e, value) => setPage(value)}
                  color="primary"
                  shape="rounded"
                  sx={{
                    "& .MuiPaginationItem-root": {
                      color: "#cbd5e1",
                      borderColor: "rgba(148, 163, 184, 0.2)",
                      fontWeight: 600,
                      transition: "all 0.3s ease",
                      "&:hover": {
                        borderColor: "rgba(148, 163, 184, 0.4)",
                        backgroundColor:
                          "rgba(148, 163, 184, 0.1)",
                      },
                    },
                    "& .Mui-selected": {
                      background:
                        "linear-gradient(135deg, #3b82f6 0%, #9333ea 100%)",
                      color: "white",
                      fontWeight: 700,
                      "&:hover": {
                        background:
                          "linear-gradient(135deg, #3b82f6 0%, #9333ea 100%)",
                      },
                    },
                  }}
                />
              </Box>
            )}
          </>
        )}

        {/* NO DATA STATE */}
        {!loading && data.length === 0 && !error && (
          <Box
            sx={{
              textAlign: "center",
              py: 12,
            }}
          >
            <ErrorIcon
              sx={{
                fontSize: 80,
                color: "#475569",
                mb: 2,
                opacity: 0.5,
              }}
            />
            <Typography
              variant="h5"
              sx={{
                color: "#94a3b8",
                mb: 1,
                fontWeight: 600,
              }}
            >
              No Data Received
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: "#64748b",
                mb: 3,
              }}
            >
              Backend returned empty data. Check backend logs and database.
            </Typography>
            <Button
              variant="contained"
              sx={{
                background:
                  "linear-gradient(135deg, #9333ea 0%, #3b82f6 100%)",
                borderRadius: "8px",
                textTransform: "none",
                px: 3,
                fontWeight: 600,
              }}
              onClick={() => window.location.reload()}
            >
              Retry Connection
            </Button>
          </Box>
        )}
      </Container>
    </Box>
  );
}

export default App;