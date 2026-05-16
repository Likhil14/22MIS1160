import React, { useState, useEffect } from 'react';
import { 
  Container, Typography, Box, FormControl, InputLabel, 
  Select, MenuItem, List, ListItem, ListItemText, 
  Card, Pagination, Chip, Badge, Button, CircularProgress
} from '@mui/material';
import { Notifications, FiberNew, DoneAll } from '@mui/icons-material';

const API_BASE_URL = "http://4.224.186.213/evaluation-service/notifications";

function App() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [typeFilter, setTypeFilter] = useState('');
  const [viewedIds, setViewedIds] = useState(() => {
    const saved = localStorage.getItem('viewed_notifications');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    const fetchNotifications = async () => {
      setLoading(true);
      try {
        let url = `${API_BASE_URL}?page=${page}&limit=${limit}`;
        if (typeFilter) url += `&notification_type=${typeFilter}`;
        
        const response = await fetch(url);
        const data = await response.json();
        setNotifications(data.notifications || []);
      } catch (error) {
        console.error("Error connecting to evaluation server:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchNotifications();
  }, [page, typeFilter, limit]);

  const markAsRead = (id) => {
    if (!viewedIds.includes(id)) {
      const updated = [...viewedIds, id];
      setViewedIds(updated);
      localStorage.setItem('viewed_notifications', JSON.stringify(updated));
    }
  };

  const getTypeColor = (type) => {
    if (type === 'Placement') return 'error';
    if (type === 'Result') return 'warning';
    return 'info';
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
        <Typography variant="h4" fontWeight="bold">Campus Notification Hub</Typography>
        <Badge badgeContent={notifications.filter(n => !viewedIds.includes(n.ID)).length} color="secondary">
          <Notifications fontSize="large" />
        </Badge>
      </Box>

      <Card sx={{ mb: 3, p: 2 }}>
        <FormControl fullWidth size="small">
          <InputLabel>Filter by Notification Type</InputLabel>
          <Select
            value={typeFilter}
            label="Filter by Notification Type"
            onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
          >
            <MenuItem value="">All Notifications</MenuItem>
            <MenuItem value="Placement">Placements Only</MenuItem>
            <MenuItem value="Result">Results Only</MenuItem>
            <MenuItem value="Event">Events Only</MenuItem>
          </Select>
        </FormControl>
      </Card>

      {loading ? (
        <Box display="flex" justifyContent="center" my={5}><CircularProgress /></Box>
      ) : (
        <List>
          {notifications.map((notif) => {
            const isRead = viewedIds.includes(notif.ID);
            return (
              <Card key={notif.ID} variant="outlined" sx={{ mb: 2, p: 1, backgroundColor: isRead ? 'grey.50' : '#fff' }}>
                <ListItem
                  secondaryAction={
                    !isRead ? (
                      <Button size="small" variant="contained" startIcon={<FiberNew />} onClick={() => markAsRead(notif.ID)}>
                        Mark Read
                      </Button>
                    ) : (
                      <Chip icon={<DoneAll />} label="Viewed" size="small" color="success" variant="outlined" />
                    )
                  }
                >
                  <ListItemText
                    primary={
                      <Box display="flex" alignItems="center" gap={1}>
                        <Chip label={notif.Type} size="small" color={getTypeColor(notif.Type)} />
                        <Typography variant="subtitle1" fontWeight={isRead ? "normal" : "bold"}>{notif.Message}</Typography>
                      </Box>
                    }
                    secondary={<Typography variant="caption">{notif.Timestamp}</Typography>}
                  />
                </ListItem>
              </Card>
            );
          })}
        </List>
      )}

      <Box display="flex" justifyContent="center" mt={3}>
        <Pagination count={10} page={page} onChange={(e, val) => setPage(val)} color="primary" />
      </Box>
    </Container>
  );
}

export default App;
