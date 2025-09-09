import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import RoleBasedSidebar from '../components/layout/RoleBasedSidebar';
import SharedActionButtons from '../components/layout/SharedActionButtons';
import { SidebarProvider, SidebarInset } from '../components/ui/sidebar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Switch } from '../components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Separator } from '../components/ui/separator';
import { Save, User, Settings as SettingsIcon, Bell, Shield, Database, Calendar } from 'lucide-react';
import { toast } from '../components/ui/use-toast';
import SlackSettings from '../components/settings/SlackSettings';
import GoogleCalendarSettings from '../components/settings/GoogleCalendarSettings';

const Settings = () => {
  const { user, userRole, loading } = useAuth();
  const [profileData, setProfileData] = useState({
    fullName: user?.full_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    department: user?.department || '',
    position: user?.position || ''
  });

  const [preferences, setPreferences] = useState({
    theme: 'light',
    emailNotifications: true,
    pushNotifications: false,
    weeklyReports: true,
    dashboardLayout: 'default'
  });

  const [systemSettings, setSystemSettings] = useState({
    defaultMeetingDuration: '30',
    reminderTime: '24',
    autoArchiveMeetings: true,
    requireMoodScore: true
  });

  const handleProfileSave = () => {
    // TODO: Implement profile update logic
    toast({
      title: "Profile Updated",
      description: "Your profile information has been saved successfully.",
    });
  };

  const handlePreferencesSave = () => {
    // TODO: Implement preferences update logic
    toast({
      title: "Preferences Updated",
      description: "Your preferences have been saved successfully.",
    });
  };

  const handleSystemSettingsSave = () => {
    // TODO: Implement system settings update logic
    toast({
      title: "System Settings Updated",
      description: "System settings have been saved successfully.",
    });
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-50 items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Only allow General Managers to access settings
  if (userRole !== 'general_manager') {
    return (
      <div className="flex h-screen bg-gray-50 items-center justify-center">
        <div className="text-center">
          <Shield className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider defaultOpen={false}>
      <div className="flex h-screen bg-gray-50 w-full">
        <SharedActionButtons />
        <RoleBasedSidebar userRole={userRole} />
        
        <SidebarInset className="flex-1 overflow-auto">
          <div className="p-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2 flex items-center gap-3">
                  <SettingsIcon className="h-6 w-6" />
                  Settings
                </h1>
                <p className="text-gray-600">Manage your profile, preferences, and system settings</p>
              </div>
            </div>

            <Tabs defaultValue="profile" className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="profile" className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Profile
                </TabsTrigger>
                <TabsTrigger value="preferences" className="flex items-center gap-2">
                  <Bell className="h-4 w-4" />
                  Preferences
                </TabsTrigger>
                <TabsTrigger value="slack" className="flex items-center gap-2">
                  <SettingsIcon className="h-4 w-4" />
                  Slack
                </TabsTrigger>
                <TabsTrigger value="calendar" className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Calendar
                </TabsTrigger>
                <TabsTrigger value="system" className="flex items-center gap-2">
                  <Database className="h-4 w-4" />
                  System
                </TabsTrigger>
              </TabsList>

              <TabsContent value="profile" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Profile Information</CardTitle>
                    <CardDescription>
                      Update your personal information and contact details
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="fullName">Full Name</Label>
                        <Input
                          id="fullName"
                          value={profileData.fullName}
                          onChange={(e) => setProfileData(prev => ({ ...prev, fullName: e.target.value }))}
                          placeholder="Enter your full name"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={profileData.email}
                          onChange={(e) => setProfileData(prev => ({ ...prev, email: e.target.value }))}
                          placeholder="Enter your email"
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone</Label>
                        <Input
                          id="phone"
                          value={profileData.phone}
                          onChange={(e) => setProfileData(prev => ({ ...prev, phone: e.target.value }))}
                          placeholder="Enter your phone number"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="department">Department</Label>
                        <Input
                          id="department"
                          value={profileData.department}
                          onChange={(e) => setProfileData(prev => ({ ...prev, department: e.target.value }))}
                          placeholder="Enter your department"
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="position">Position</Label>
                      <Input
                        id="position"
                        value={profileData.position}
                        onChange={(e) => setProfileData(prev => ({ ...prev, position: e.target.value }))}
                        placeholder="Enter your position"
                      />
                    </div>
                    
                    <Separator />
                    
                    <Button onClick={handleProfileSave} className="flex items-center gap-2">
                      <Save className="h-4 w-4" />
                      Save Profile
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="preferences" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Notification Preferences</CardTitle>
                    <CardDescription>
                      Configure how you receive notifications and updates
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <div className="text-base font-medium">Email Notifications</div>
                        <div className="text-sm text-muted-foreground">
                          Receive email updates about meetings and system events
                        </div>
                      </div>
                      <Switch
                        checked={preferences.emailNotifications}
                        onCheckedChange={(checked) => setPreferences(prev => ({ ...prev, emailNotifications: checked }))}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <div className="text-base font-medium">Push Notifications</div>
                        <div className="text-sm text-muted-foreground">
                          Receive browser notifications for important updates
                        </div>
                      </div>
                      <Switch
                        checked={preferences.pushNotifications}
                        onCheckedChange={(checked) => setPreferences(prev => ({ ...prev, pushNotifications: checked }))}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <div className="text-base font-medium">Weekly Reports</div>
                        <div className="text-sm text-muted-foreground">
                          Receive weekly summary reports via email
                        </div>
                      </div>
                      <Switch
                        checked={preferences.weeklyReports}
                        onCheckedChange={(checked) => setPreferences(prev => ({ ...prev, weeklyReports: checked }))}
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Interface Preferences</CardTitle>
                    <CardDescription>
                      Customize your application interface and layout
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="theme">Theme</Label>
                      <Select value={preferences.theme} onValueChange={(value) => setPreferences(prev => ({ ...prev, theme: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select theme" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="light">Light</SelectItem>
                          <SelectItem value="dark">Dark</SelectItem>
                          <SelectItem value="system">System</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="dashboardLayout">Dashboard Layout</Label>
                      <Select value={preferences.dashboardLayout} onValueChange={(value) => setPreferences(prev => ({ ...prev, dashboardLayout: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select layout" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="default">Default</SelectItem>
                          <SelectItem value="compact">Compact</SelectItem>
                          <SelectItem value="expanded">Expanded</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <Separator />
                    
                    <Button onClick={handlePreferencesSave} className="flex items-center gap-2">
                      <Save className="h-4 w-4" />
                      Save Preferences
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="slack" className="space-y-6">
                <SlackSettings />
              </TabsContent>

              <TabsContent value="calendar" className="space-y-6">
                <GoogleCalendarSettings />
              </TabsContent>

              <TabsContent value="system" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Meeting Settings</CardTitle>
                    <CardDescription>
                      Configure default settings for meetings and scheduling
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="defaultMeetingDuration">Default Meeting Duration (minutes)</Label>
                      <Select value={systemSettings.defaultMeetingDuration} onValueChange={(value) => setSystemSettings(prev => ({ ...prev, defaultMeetingDuration: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select duration" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="15">15 minutes</SelectItem>
                          <SelectItem value="30">30 minutes</SelectItem>
                          <SelectItem value="45">45 minutes</SelectItem>
                          <SelectItem value="60">60 minutes</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="reminderTime">Default Reminder Time (hours)</Label>
                      <Select value={systemSettings.reminderTime} onValueChange={(value) => setSystemSettings(prev => ({ ...prev, reminderTime: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select reminder time" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1 hour</SelectItem>
                          <SelectItem value="2">2 hours</SelectItem>
                          <SelectItem value="4">4 hours</SelectItem>
                          <SelectItem value="24">24 hours</SelectItem>
                          <SelectItem value="48">48 hours</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <div className="text-base font-medium">Auto-archive Old Meetings</div>
                        <div className="text-sm text-muted-foreground">
                          Automatically archive meetings older than 90 days
                        </div>
                      </div>
                      <Switch
                        checked={systemSettings.autoArchiveMeetings}
                        onCheckedChange={(checked) => setSystemSettings(prev => ({ ...prev, autoArchiveMeetings: checked }))}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <div className="text-base font-medium">Require Mood Score</div>
                        <div className="text-sm text-muted-foreground">
                          Make mood scoring mandatory for all meetings
                        </div>
                      </div>
                      <Switch
                        checked={systemSettings.requireMoodScore}
                        onCheckedChange={(checked) => setSystemSettings(prev => ({ ...prev, requireMoodScore: checked }))}
                      />
                    </div>
                    
                    <Separator />
                    
                    <Button onClick={handleSystemSettingsSave} className="flex items-center gap-2">
                      <Save className="h-4 w-4" />
                      Save System Settings
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default Settings; 