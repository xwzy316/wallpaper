<template>
	<view class="noticeLayout">
		<!-- 标题区域优化 -->
		<view class="title-box">
			<view class="tag" v-if="detail.select">
				<uni-tag inverted text="置顶" type="error" />
			</view>
			<text class="title-text">{{detail.title}}</text>
		</view>
		
		<!-- 信息区域优化 -->
		<view class="info-box">
			<view class="info-item">
				<uni-icons type="person" size="14" color="#666"></uni-icons>
				<text class="info-text">{{detail.author}}</text>
			</view>
			<view class="info-item">
				<uni-icons type="calendar" size="14" color="#666"></uni-icons>
				<uni-dateformat :date="detail.publish_date" format="yyyy-MM-dd hh:mm:ss" class="info-text"></uni-dateformat>
			</view>
		</view>
		
		<!-- 内容区域优化 -->
		<view class="content-box">
			<mp-html :content="detail.content" />
		</view>
		
		<!-- 阅读量优化 -->
		<view class="count-box">
			<uni-icons type="eye" size="14" color="#999"></uni-icons>
			<text class="count-text">阅读 {{detail.view_count}}</text>
		</view>
	</view>
</template>

<script setup>
import {apiNoticeDetail} from "@/api/apis.js"
import { ref } from "vue";
import {onLoad} from "@dcloudio/uni-app"

const detail = ref({})
let noticeId
onLoad((e)=>{
	noticeId = e.id
	getNoticeDetail();
})

const getNoticeDetail = ()=>{
	apiNoticeDetail(noticeId).then(res=>{
		res.data.content = res.data.content.replace(/\\"/g, '"');
		detail.value = res.data
	})
}
</script>

<style lang="scss" scoped>
.noticeLayout {
	padding: 32rpx;
	background-color: #fff;
	border-radius: 16rpx;
	box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.05);
	margin: 24rpx;
	
	.title-box {
		display: flex;
		align-items: center;
		margin-bottom: 32rpx;
		padding-bottom: 28rpx;
		border-bottom: 1rpx solid #f0f0f0;
		
		.tag {
			margin-right: 16rpx;
			transform: scale(0.85);
			transform-origin: left center;
		}
		
		.title-text {
			font-size: 40rpx;
			font-weight: 600;
			color: #1a1a1a;
			line-height: 1.5;
			flex: 1;
		}
	}
	
	.info-box {
		display: flex;
		align-items: center;
		margin-bottom: 40rpx;
		
		.info-item {
			display: flex;
			align-items: center;
			margin-right: 36rpx;
			
			.info-text {
				font-size: 26rpx;
				color: #666;
				margin-left: 8rpx;
			}
		}
	}
	
	.content-box {
		padding: 32rpx 0;
		line-height: 1.8;
		font-size: 30rpx;
		color: #333;
		border-bottom: 1rpx solid #f5f5f5;
		
		// 增强内容区域的样式
		::v-deep p {
			margin-bottom: 32rpx;
		}
		
		::v-deep img {
			max-width: 100%;
			border-radius: 12rpx;
			margin: 32rpx 0;
			box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.08);
		}
		
		::v-deep h3 {
			color: #1a1a1a;
			font-size: 36rpx;
			margin: 40rpx 0 24rpx;
			padding-bottom: 16rpx;
			border-bottom: 1rpx solid #f0f0f0;
		}
		
		::v-deep ul {
			padding-left: 40rpx;
			margin: 24rpx 0;
		}
		
		::v-deep li {
			margin-bottom: 16rpx;
		}
	}
	
	.count-box {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		padding-top: 32rpx;
		
		.count-text {
			font-size: 26rpx;
			color: #999;
			margin-left: 8rpx;
		}
	}
}
</style>