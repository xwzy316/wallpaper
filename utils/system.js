// 使用 wx.getWindowInfo 获取状态栏高度
export const getStatusBarHeight = () => {
  try {
    // 调用 wx.getWindowInfo 获取窗口信息
    const windowInfo = wx.getWindowInfo();
    // 返回状态栏高度，如果不存在则返回默认值 15
    return windowInfo?.statusBarHeight || 15;
  } catch (error) {
    console.error('Failed to get status bar height:', error);
    // 捕获异常时返回默认值
    return 15;
  }
};

export const getTitleBarHeight = ()=>{
	if(uni.getMenuButtonBoundingClientRect){
		let {top,height} = uni.getMenuButtonBoundingClientRect();
		return height + (top - getStatusBarHeight())*2		
	}else{
		return 40;
	}
}

export const  getNavBarHeight = ()=> getStatusBarHeight()+getTitleBarHeight();

export const getLeftIconLeft = ()=> {
	// #ifdef MP-TOUTIAO
		let {leftIcon:{left,width}}  = tt.getCustomButtonBoundingClientRect();
		return left+ parseInt(width);
	// #endif
	
	// #ifndef MP-TOUTIAO
		return 0
	// #endif	
}