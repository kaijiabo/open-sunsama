//! Native menu/tray strings. The language is pushed from the web app, which
//! owns the user-facing preference; nothing here is persisted.

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Language {
    En,
    ZhCn,
}

impl Language {
    /// The web app sends BCP-47 tags ("en", "zh-CN"). Any `zh*` tag maps to
    /// Simplified Chinese, matching the web app's normalization.
    pub fn from_tag(tag: &str) -> Self {
        if tag.trim().to_ascii_lowercase().starts_with("zh") {
            Self::ZhCn
        } else {
            Self::En
        }
    }
}

pub struct MenuTexts {
    pub app_name: &'static str,
    pub about: &'static str,
    pub check_updates: &'static str,
    pub settings: &'static str,
    pub hide: &'static str,
    pub hide_others: &'static str,
    pub show_all: &'static str,
    pub quit: &'static str,
    pub file: &'static str,
    pub new_task: &'static str,
    pub close_window: &'static str,
    pub edit: &'static str,
    pub undo: &'static str,
    pub redo: &'static str,
    pub cut: &'static str,
    pub copy: &'static str,
    pub paste: &'static str,
    pub select_all: &'static str,
    pub view: &'static str,
    pub today: &'static str,
    pub calendar: &'static str,
    pub reload: &'static str,
    pub fullscreen: &'static str,
    pub window: &'static str,
    pub minimize: &'static str,
    pub zoom: &'static str,
    pub bring_all_to_front: &'static str,
    pub help: &'static str,
    pub documentation: &'static str,
    pub report_issue: &'static str,
    pub reset_local_data: &'static str,
    pub tray_new_task: &'static str,
    pub tray_today: &'static str,
    pub tray_calendar: &'static str,
    pub tray_show_hide: &'static str,
    pub tray_settings: &'static str,
    pub tray_check_updates: &'static str,
    pub tray_reset_local_data: &'static str,
    pub tray_quit: &'static str,
}

const EN: MenuTexts = MenuTexts {
    app_name: "Open Sunsama",
    about: "About Open Sunsama",
    check_updates: "Check for Updates...",
    settings: "Settings...",
    hide: "Hide Open Sunsama",
    hide_others: "Hide Others",
    show_all: "Show All",
    quit: "Quit Open Sunsama",
    file: "File",
    new_task: "New Task",
    close_window: "Close Window",
    edit: "Edit",
    undo: "Undo",
    redo: "Redo",
    cut: "Cut",
    copy: "Copy",
    paste: "Paste",
    select_all: "Select All",
    view: "View",
    today: "Today",
    calendar: "Calendar",
    reload: "Reload",
    fullscreen: "Enter Full Screen",
    window: "Window",
    minimize: "Minimize",
    zoom: "Zoom",
    bring_all_to_front: "Bring All to Front",
    help: "Help",
    documentation: "Documentation",
    report_issue: "Report Issue",
    reset_local_data: "Reset Local Data and Reload",
    tray_new_task: "New Task",
    tray_today: "Today View",
    tray_calendar: "Calendar",
    tray_show_hide: "Show/Hide Window",
    tray_settings: "Settings...",
    tray_check_updates: "Check for Updates...",
    tray_reset_local_data: "Reset Local Data and Reload",
    tray_quit: "Quit Open Sunsama",
};

const ZH_CN: MenuTexts = MenuTexts {
    app_name: "Open Sunsama",
    about: "关于 Open Sunsama",
    check_updates: "检查更新...",
    settings: "设置...",
    hide: "隐藏 Open Sunsama",
    hide_others: "隐藏其他",
    show_all: "显示全部",
    quit: "退出 Open Sunsama",
    file: "文件",
    new_task: "新建任务",
    close_window: "关闭窗口",
    edit: "编辑",
    undo: "撤销",
    redo: "重做",
    cut: "剪切",
    copy: "复制",
    paste: "粘贴",
    select_all: "全选",
    view: "视图",
    today: "今天",
    calendar: "日历",
    reload: "重新加载",
    fullscreen: "进入全屏",
    window: "窗口",
    minimize: "最小化",
    zoom: "缩放",
    bring_all_to_front: "全部置于顶层",
    help: "帮助",
    documentation: "文档",
    report_issue: "报告问题",
    reset_local_data: "重置本地数据并重新加载",
    tray_new_task: "新建任务",
    tray_today: "今天视图",
    tray_calendar: "日历",
    tray_show_hide: "显示/隐藏窗口",
    tray_settings: "设置...",
    tray_check_updates: "检查更新...",
    tray_reset_local_data: "重置本地数据并重新加载",
    tray_quit: "退出 Open Sunsama",
};

pub fn texts(language: Language) -> &'static MenuTexts {
    match language {
        Language::En => &EN,
        Language::ZhCn => &ZH_CN,
    }
}
