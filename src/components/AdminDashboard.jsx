// pages/admin/dashboard.jsx - Admin dashboard
'use client';

import React, { useState, useEffect } from 'react';
import styles from "../styles/AdminDashboard.module.css";
import axios from 'axios';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import styles from '@/styles/AdminDashboard.module.css';

const COLORS = ['#667eea', '#764ba2', '#f093fb'];

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [analyticsRes, leaderboardRes] = await Promise.all([
        axios.get('/api/admin/analytics'),
        axios.get('/api/admin/leaderboard')
      ]);

      setAnalytics(analyticsRes.data);
      setLeaderboard(leaderboardRes.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className={styles.loading}>Loading analytics...</div>;
  }

  if (error) {
    return <div className={styles.error}>Error: {error}</div>;
  }

  return (
    <div className={styles.dashboardContainer}>
      <header className={styles.header}>
        <h1>Sudoku Master - Admin Dashboard</h1>
        <button onClick={fetchData} className={styles.refreshButton}>
          🔄 Refresh
        </button>
      </header>

      <main className={styles.mainContent}>
        {/* Key Metrics */}
        <section className={styles.metricsSection}>
          <h2>Key Metrics</h2>
          <div className={styles.metricsGrid}>
            <div className={styles.metricCard}>
              <h3>Total Users</h3>
              <p className={styles.metricValue}>
                {analytics?.totalUsers || 0}
              </p>
            </div>
            <div className={styles.metricCard}>
              <h3>Games Played</h3>
              <p className={styles.metricValue}>
                {analytics?.totalGamesPlayed || 0}
              </p>
            </div>
            <div className={styles.metricCard}>
              <h3>Avg Time/Game</h3>
              <p className={styles.metricValue}>
                {analytics?.avgTimePerGame?.toFixed(1) || 0}s
              </p>
            </div>
            <div className={styles.metricCard}>
              <h3>Solver Usage</h3>
              <p className={styles.metricValue}>
                {analytics?.solverUsageRate?.toFixed(1) || 0}%
              </p>
            </div>
          </div>
        </section>

        {/* Charts */}
        <section className={styles.chartsSection}>
          <div className={styles.chartCard}>
            <h3>Games by Difficulty</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={[
                    {
                      name: 'Easy',
                      value: analytics?.gamesByDifficulty?.easy || 0
                    },
                    {
                      name: 'Medium',
                      value: analytics?.gamesByDifficulty?.medium || 0
                    },
                    {
                      name: 'Hard',
                      value: analytics?.gamesByDifficulty?.hard || 0
                    }
                  ]}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {COLORS.map((color, index) => (
                    <Cell key={`cell-${index}`} fill={color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className={styles.chartCard}>
            <h3>Algorithm Usage</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics?.algorithmUsage || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#667eea" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className={styles.chartCard} style={{ gridColumn: '1 / -1' }}>
            <h3>Daily Game Trends</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analytics?.dailyTrends || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="games" stroke="#667eea" />
                <Line type="monotone" dataKey="users" stroke="#764ba2" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Leaderboard */}
        <section className={styles.leaderboardSection}>
          <h2>Top Players</h2>
          <div className={styles.leaderboardTable}>
            <table>
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Player</th>
                  <th>Games Won</th>
                  <th>Win Rate</th>
                  <th>Avg Time</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((player, index) => (
                  <tr key={player._id}>
                    <td>{index + 1}</td>
                    <td className={styles.playerName}>
                      {player.profileImage && (
                        <img src={player.profileImage} alt={player.name} />
                      )}
                      {player.name}
                    </td>
                    <td>{player.stats?.gamesWon || 0}</td>
                    <td>
                      {player.stats?.totalGamesPlayed > 0
                        ? (
                            (player.stats.gamesWon /
                              player.stats.totalGamesPlayed) *
                            100
                          ).toFixed(1)
                        : 0}
                      %
                    </td>
                    <td>
                      {player.stats?.totalTimeSpent &&
                      player.stats?.gamesWon > 0
                        ? (player.stats.totalTimeSpent / player.stats.gamesWon).toFixed(0)
                        : '-'}
                      s
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}