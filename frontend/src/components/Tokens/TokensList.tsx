'use client';
import React, { useEffect, useState, useCallback, useMemo } from "react";
import { 
  Box, 
  TableContainer, 
  Typography, 
  Paper, 
  Table, 
  TableHead, 
  TableCell, 
  TableBody, 
  TableRow, 
  Button,
  CircularProgress,
  useTheme,
  Chip,
  useMediaQuery,
  Card,
  CardContent,
  Stack,
  Grid,
  IconButton,
  Tooltip,
  Alert,
  Skeleton,
  TableSortLabel,
  InputAdornment,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  SelectChangeEvent
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  ContentCopy as CopyIcon,
  Check as CheckIcon,
  Search as SearchIcon
} from '@mui/icons-material';
import { useActions } from "@/hooks/useActions";
import { useJWT } from '@/context/JWTContext';
import { formatAddress } from '@/utils';
import { toast } from 'react-toastify';
import { Token } from '@/types/token';

type SortField = 'name' | 'symbol' | 'balance' | 'network';
type SortDirection = 'asc' | 'desc';

// Utility function to format balance
const formatBalance = (balance: string, decimals: number): string => {
  try {
    const num = parseFloat(balance);
    if (isNaN(num)) return balance;
    
    // Format large numbers with commas and appropriate decimal places
    if (num >= 1000000) {
      return num.toLocaleString('en-US', { 
        maximumFractionDigits: 2,
        notation: 'compact',
        compactDisplay: 'short'
      });
    }
    if (num >= 1) {
      return num.toLocaleString('en-US', { maximumFractionDigits: 4 });
    }
    return num.toLocaleString('en-US', { maximumFractionDigits: 8 });
  } catch {
    return balance;
  }
};

// Copy to clipboard utility
const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    // Fallback for older browsers
    try {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      return true;
    } catch {
      return false;
    }
  }
};

// Address cell component with copy functionality
const AddressCell = ({ address }: { address: string }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    const success = await copyToClipboard(address);
    if (success) {
      setCopied(true);
      toast.success('Address copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } else {
      toast.error('Failed to copy address');
    }
  }, [address]);

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
      <Typography variant="body2" component="span">
        {formatAddress(address)}
      </Typography>
      <Tooltip title={copied ? 'Copied!' : 'Copy address'}>
        <IconButton
          size="small"
          onClick={handleCopy}
          aria-label={`Copy address ${formatAddress(address)}`}
          sx={{ 
            p: 0.5,
            '&:hover': { backgroundColor: 'action.hover' }
          }}
        >
          {copied ? (
            <CheckIcon fontSize="small" color="success" />
          ) : (
            <CopyIcon fontSize="small" />
          )}
        </IconButton>
      </Tooltip>
    </Box>
  );
};

// Mobile token card component
const TokenCard = ({ token }: { token: Token }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    const success = await copyToClipboard(token.address);
    if (success) {
      setCopied(true);
      toast.success('Address copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } else {
      toast.error('Failed to copy address');
    }
  }, [token.address]);

  return (
    <Card 
      sx={{ 
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          boxShadow: 4,
          transform: 'translateY(-2px)'
        }
      }}
    >
      <CardContent>
        <Stack spacing={1.5}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Box>
              <Typography variant="h6" component="div" sx={{ fontWeight: 600 }}>
                {token.name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {token.symbol}
              </Typography>
            </Box>
            <Chip 
              label={token.network}
              size="small"
              color="primary"
              variant="outlined"
            />
          </Box>
          
          <Box>
            <Typography variant="caption" color="text.secondary" display="block">
              Balance
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 500 }}>
              {formatBalance(token.balance, token.decimals)} {token.symbol}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }}>
              {formatAddress(token.address)}
            </Typography>
            <Tooltip title={copied ? 'Copied!' : 'Copy address'}>
              <IconButton
                size="small"
                onClick={handleCopy}
                aria-label={`Copy address ${formatAddress(token.address)}`}
              >
                {copied ? (
                  <CheckIcon fontSize="small" color="success" />
                ) : (
                  <CopyIcon fontSize="small" />
                )}
              </IconButton>
            </Tooltip>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
};

// Loading skeleton component
const LoadingSkeleton = ({ isMobile }: { isMobile: boolean }) => {
  if (isMobile) {
    return (
      <Grid container spacing={2}>
        {[1, 2, 3].map((i) => (
          <Grid item xs={12} key={i}>
            <Card>
              <CardContent>
                <Stack spacing={2}>
                  <Skeleton variant="text" width="60%" height={32} />
                  <Skeleton variant="text" width="40%" height={24} />
                  <Skeleton variant="rectangular" width="80px" height={24} />
                  <Skeleton variant="text" width="50%" height={20} />
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    );
  }

  return (
    <TableContainer component={Paper} sx={{ mt: 2 }}>
      <Table>
        <TableHead>
          <TableRow>
            {[1, 2, 3, 4, 5].map((i) => (
              <TableCell key={i}>
                <Skeleton variant="text" width="80%" />
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {[1, 2, 3, 4, 5].map((i) => (
            <TableRow key={i}>
              {[1, 2, 3, 4, 5].map((j) => (
                <TableCell key={j}>
                  <Skeleton variant="text" />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

// Empty state component
const EmptyState = ({ message }: { message: string }) => (
  <Box
    sx={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      py: 8,
      px: 2,
      textAlign: 'center'
    }}
  >
    <Typography variant="h6" color="text.secondary" gutterBottom>
      {message}
    </Typography>
    <Typography variant="body2" color="text.secondary">
      Your tokens will appear here once available
    </Typography>
  </Box>
);

export const TokensList = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [tokens, setTokens] = useState<Token[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [searchQuery, setSearchQuery] = useState('');
  const [networkFilter, setNetworkFilter] = useState<string>('all');
  
  const { isAuthenticated, isLoading: isAuthLoading } = useJWT();
  const { isConnected, createAccount, fetchTokens } = useActions();

  const handleFetchTokens = useCallback(async (showLoading = true) => {
    if (!isAuthenticated) return;

    try {
      if (showLoading) setIsLoading(true);
      setError(null);
      const fetchedTokens = await fetchTokens();
      setTokens(fetchedTokens);
      if (fetchedTokens.length === 0 && showLoading) {
        toast.info('No tokens found for this address');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch tokens';
      setError(message);
      setTokens([]);
      if (showLoading) {
        toast.error(message);
      }
    } finally {
      if (showLoading) setIsLoading(false);
    }
  }, [isAuthenticated, fetchTokens]);

  const handleCreateAccount = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      await createAccount();
      toast.success('Account created successfully');
      // Refresh tokens after account creation
      await handleFetchTokens();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create account';
      toast.error(message);
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [createAccount, handleFetchTokens]);

  const handleSort = useCallback((field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  }, [sortField, sortDirection]);

  // Filter and sort tokens
  const filteredAndSortedTokens = useMemo(() => {
    let filtered = [...tokens];

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (token) =>
          token.name.toLowerCase().includes(query) ||
          token.symbol.toLowerCase().includes(query) ||
          token.address.toLowerCase().includes(query) ||
          token.network.toLowerCase().includes(query)
      );
    }

    // Apply network filter
    if (networkFilter !== 'all') {
      filtered = filtered.filter((token) => token.network === networkFilter);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue: string | number = a[sortField];
      let bValue: string | number = b[sortField];

      if (sortField === 'balance') {
        aValue = parseFloat(a.balance) || 0;
        bValue = parseFloat(b.balance) || 0;
      } else {
        aValue = String(aValue).toLowerCase();
        bValue = String(bValue).toLowerCase();
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [tokens, searchQuery, networkFilter, sortField, sortDirection]);

  // Get unique networks for filter
  const uniqueNetworks = useMemo(() => {
    const networks = new Set(tokens.map((token: Token) => token.network));
    return Array.from(networks).sort();
  }, [tokens]);

  useEffect(() => {
    handleFetchTokens();
  }, [handleFetchTokens]);

  // Show loading state during initial auth check or token fetch
  if (isAuthLoading || (isLoading && tokens.length === 0 && !error)) {
    return (
      <Box sx={{ 
        p: { xs: 2, sm: 3 },
        maxWidth: 1200,
        mx: 'auto',
        width: '100%'
      }}>
        <LoadingSkeleton isMobile={isMobile} />
      </Box>
    );
  }

  return (
    <Box sx={{ 
      p: { xs: 2, sm: 3 },
      maxWidth: 1200,
      mx: 'auto',
      width: '100%'
    }}>
      {/* Error Alert */}
      {error && (
        <Alert 
          severity="error" 
          sx={{ mb: 2 }}
          action={
            <Button 
              color="inherit" 
              size="small" 
              onClick={() => handleFetchTokens()}
            >
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {/* Create Account Button */}
      {!isAuthenticated && isConnected && (
        <Box sx={{ mb: 3 }}>
          <Button 
            onClick={handleCreateAccount}
            variant="contained"
            size="large"
            fullWidth={isMobile}
            disabled={isLoading}
            sx={{ py: 1.5 }}
          >
            Create Account
          </Button>
        </Box>
      )}

      {/* Authenticated Content */}
      {isAuthenticated && (
        <>
          {/* Header with controls */}
          <Box sx={{ 
            mb: 2, 
            display: 'flex', 
            flexDirection: isMobile ? 'column' : 'row',
            gap: 2,
            alignItems: isMobile ? 'stretch' : 'center'
          }}>
            <Box sx={{ 
              display: 'flex', 
              gap: 2, 
              flex: 1,
              flexDirection: isMobile ? 'column' : 'row'
            }}>
              {/* Search */}
              <TextField
                placeholder="Search tokens..."
                value={searchQuery}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                size="small"
                fullWidth={isMobile}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
                sx={{ flex: isMobile ? 'none' : 1 }}
              />

              {/* Network Filter */}
              <FormControl size="small" sx={{ minWidth: isMobile ? '100%' : 150 }}>
                <InputLabel>Network</InputLabel>
                <Select
                  value={networkFilter}
                  label="Network"
                  onChange={(e: SelectChangeEvent<string>) => setNetworkFilter(e.target.value)}
                >
                  <MenuItem value="all">All Networks</MenuItem>
              {uniqueNetworks.map((network: string) => (
                <MenuItem key={network} value={network}>
                  {network}
                </MenuItem>
              ))}
                </Select>
              </FormControl>
            </Box>

            {/* Refresh Button */}
            <Tooltip title="Refresh tokens">
              <IconButton
                onClick={() => handleFetchTokens()}
                disabled={isLoading}
                aria-label="Refresh tokens"
                sx={{
                  alignSelf: isMobile ? 'flex-start' : 'center',
                  ...(isMobile && { alignSelf: 'flex-end' })
                }}
              >
                <RefreshIcon 
                  sx={{ 
                    animation: isLoading ? 'spin 1s linear infinite' : 'none',
                    '@keyframes spin': {
                      '0%': { transform: 'rotate(0deg)' },
                      '100%': { transform: 'rotate(360deg)' }
                    }
                  }}
                />
              </IconButton>
            </Tooltip>
          </Box>

          {/* Tokens Display */}
          {isLoading && tokens.length > 0 ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
              <CircularProgress size={24} />
            </Box>
          ) : filteredAndSortedTokens.length === 0 ? (
            <Paper sx={{ mt: 2 }}>
              <EmptyState 
                message={
                  searchQuery || networkFilter !== 'all' 
                    ? 'No tokens match your filters' 
                    : 'No Token Balances'
                }
              />
            </Paper>
          ) : isMobile ? (
            // Mobile view - Card layout
            <Grid container spacing={2}>
              {filteredAndSortedTokens.map((token: Token) => (
                <Grid item xs={12} key={`${token.address}-${token.network}`}>
                  <TokenCard token={token} />
                </Grid>
              ))}
            </Grid>
          ) : (
            // Desktop view - Table layout
            <TableContainer 
              component={Paper} 
              sx={{ 
                mt: 2,
                '& .MuiTableRow:hover': {
                  backgroundColor: 'action.hover'
                }
              }}
            >
              <Table stickyHeader aria-label="tokens table">
                <TableHead>
                  <TableRow>
                    <TableCell>
                      <TableSortLabel
                        active={sortField === 'name'}
                        direction={sortField === 'name' ? sortDirection : 'asc'}
                        onClick={() => handleSort('name')}
                      >
                        Name
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={sortField === 'symbol'}
                        direction={sortField === 'symbol' ? sortDirection : 'asc'}
                        onClick={() => handleSort('symbol')}
                      >
                        Symbol
                      </TableSortLabel>
                    </TableCell>
                    <TableCell align="right">
                      <TableSortLabel
                        active={sortField === 'balance'}
                        direction={sortField === 'balance' ? sortDirection : 'asc'}
                        onClick={() => handleSort('balance')}
                      >
                        Balance
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={sortField === 'network'}
                        direction={sortField === 'network' ? sortDirection : 'asc'}
                        onClick={() => handleSort('network')}
                      >
                        Network
                      </TableSortLabel>
                    </TableCell>
                    <TableCell align="center">Address</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredAndSortedTokens.map((token: Token) => (
                    <TableRow 
                      key={`${token.address}-${token.network}`}
                      hover
                      sx={{ cursor: 'pointer' }}
                    >
                      <TableCell>{token.name}</TableCell>
                      <TableCell>
                        <Chip 
                          label={token.symbol} 
                          size="small" 
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {formatBalance(token.balance, token.decimals)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={token.network} 
                          size="small" 
                          color="primary"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell align="center">
                        <AddressCell address={token.address} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}

          {/* Results count */}
          {(searchQuery || networkFilter !== 'all') && (
            <Typography 
              variant="caption" 
              color="text.secondary" 
              sx={{ mt: 2, display: 'block', textAlign: 'center' }}
            >
              Showing {filteredAndSortedTokens.length} of {tokens.length} tokens
            </Typography>
          )}
        </>
      )}
    </Box>
  );
};

export default TokensList;
