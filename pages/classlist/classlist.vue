<template>
	<view class="classlist">
		<!-- 内容区域 - 使用transition组件添加平滑过渡 -->
		<transition name="fade">
			<view class="content" v-if="classList.length">
				<navigator :url="'/pages/preview/preview?id='+item._id+'&groupid='+item.group_id" 
					class="item"
					v-for="item in classList" 
					:key="item._id">
					<view class="image-container">
						<image :src="item.small_picurl" 
							mode="aspectFill"
							:lazy-load="true">
						</image>
						<view class="corner-mark" v-if="item.group_id">
							套图
						</view>
					</view>
				</navigator>
			</view>
		</transition>

		<!-- 加载中状态 -->
		<view class="loadingLayout" v-if="isLoading">
			<uni-load-more status="loading"></uni-load-more>
		</view>

		<!-- 无数据状态 -->
		<view class="no-data" v-else-if="!isLoading && !classList.length">
			<image src="/static/images/no-data.jpg" mode="widthFix" class="no-data-img"></image>
			<text class="no-data-text">是空的呢</text>
		</view>

		<!-- 无更多数据状态 -->
		<view class="loadingLayout" v-if="!isLoading && noData && classList.length">
			<uni-load-more status="noMore"></uni-load-more>
		</view>

		<view class="safe-area-inset-bottom"></view>
	</view>
</template>

<script setup>
	import { ref, onMounted, nextTick } from 'vue';
	import { onLoad, onUnload, onReachBottom, onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app"

	import { apiGetClassList } from "@/api/apis.js"
	import { apiGetHistoryList } from '@/api/user.js';
	import { gotoHome } from "@/utils/common.js"
	
	// 分类列表数据
	const classList = ref([]);
	const noData = ref(false);
	const isLoading = ref(false); // 控制加载状态
	const isPreloading = ref(false); // 添加预加载状态控制

	// 定义data参数
	const queryParams = {
		pageNum: 1,
		pageSize: 12
	}
	let pageName;

	onLoad((e) => {
		let { id = null, name = null, type = null } = e;
		if (type) queryParams.type = type;
		if (id) queryParams.classify_id = id;

		pageName = name || '分类列表'
		// 修改导航标题
		uni.setNavigationBarTitle({
			title: pageName
		})
		// 执行获取分类列表方法
		getClassList();
	})

	onReachBottom(() => {
		// 如果没有更多数据或正在加载中，则不执行加载
		if (noData.value || isLoading.value) return;
		queryParams.pageNum++;
		getClassList();
	})

	// 获取分类列表网络数据
	const getClassList = async () => {
		// 开始加载，显示loading
		isLoading.value = true;
		
		try {
			let res;
			if (queryParams.classify_id) {
				res = await apiGetClassList(queryParams);
			} else if (queryParams.type) {
				res = await apiGetHistoryList(queryParams);
			}
			
			// 关键修复：确保list是数组，避免null/undefined导致的错误
			const newList = res?.data?.list || [];
			
			// 合并数据
			classList.value = [...classList.value, ...newList];
			
			// 判断是否还有更多数据
			if (newList.length < queryParams.pageSize) {
				noData.value = true;
			} else {
				// 预加载下一页数据
				preloadNextPage();
			}
			
			uni.setStorageSync("storgClassList", classList.value);
		} catch (error) {
			console.error('获取数据失败:', error);
			// 出错时也标记为无数据，避免无限加载
			if (classList.value.length === 0) {
				noData.value = true;
			}
		} finally {
			// 无论成功失败，都结束加载状态
			isLoading.value = false;
		}
	}

	// 修改 preloadNextPage 方法
	const preloadNextPage = async () => {
		if (isPreloading.value || noData.value) return;
		
		isPreloading.value = true;
		const nextPageParams = { ...queryParams, pageNum: queryParams.pageNum + 1 };
		
		try {
			let res;
			if (nextPageParams.classify_id) {
				res = await apiGetClassList(nextPageParams);
			} else if (nextPageParams.type) {
				res = await apiGetHistoryList(nextPageParams);
			}
			
			const nextList = res?.data?.list || [];
			
			// 使用Promise.all并行预加载图片
			await Promise.all(nextList.map(item => {
				return new Promise((resolve, reject) => {
					uni.downloadFile({
						url: item.small_picurl,
						success: () => {
							resolve();
						},
						fail: (error) => {
							console.error('图片预加载失败:', error);
							resolve(); // 即使失败也继续执行
						}
					});
				});
			}));
			
		} catch (error) {
			console.error('预加载失败:', error);
		} finally {
			isPreloading.value = false;
		}
	}

	// 分享给好友
	onShareAppMessage((e) => {
		return {
			title: "每日颜选壁纸-" + pageName,
			path: "/pages/classlist/classlist?id=" + queryParams.classify_id + "&name=" + pageName
		}
	})

	// 分享朋友圈
	onShareTimeline(() => {
		return {
			title: "每日颜选壁纸-" + pageName,
			query: "id=" + queryParams.classify_id + "&name=" + pageName
		}
	})

	onUnload(() => {
		uni.removeStorageSync("storgClassList")
	})
</script>

<style lang="scss" scoped>
	.classlist {
		// 添加淡入淡出过渡效果
		.fade-enter-active,
		.fade-leave-active {
			transition: opacity 0.3s ease;
		}
		
		.fade-enter-from,
		.fade-leave-to {
			opacity: 0;
		}
		
		.content {
			display: grid;
			grid-template-columns: repeat(3, 1fr);
			gap: 5rpx;
			padding: 5rpx;
			will-change: transform; // 优化渲染性能
			
			.item {
				height: 440rpx;
				transform: translateZ(0); // 开启硬件加速
				
				.image-container {
					position: relative; // 容器设为相对定位
					width: 100%;
					height: 100%;

					image {
						width: 100%;
						height: 100%;
						display: block;
					}

					// 角标样式
					.corner-mark {
						position: absolute;
						top: 0;
						left: 0;
						background: rgba(255, 107, 156, 0.85);
						color: #fff;
						font-size: 18rpx;
						padding: 4rpx 12rpx;
						border-radius: 1rpx;
						z-index: 10;

						text-shadow: 1rpx 1rpx 2rpx rgba(0, 0, 0, 0.5);
					}
				}
			}
		}
		
		.loadingLayout {
			padding: 30rpx 0;
			display: flex;
			justify-content: center;
		}
		
		// 无数据样式
		.no-data {
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			padding-top: 200rpx;
			
			.no-data-img {
				width: 200rpx;
				margin-bottom: 30rpx;
			}
			
			.no-data-text {
				color: #999;
				font-size: 28rpx;
			}
		}
	}
</style>
