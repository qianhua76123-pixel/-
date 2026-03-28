/**
 * 差异检测器
 * 负责检测点击坐标是否在差异区域内
 */

import type { Difference } from '@/stores/useGameStore';

export interface ClickPosition {
  x: number; // 0-1 相对坐标
  y: number; // 0-1 相对坐标
}

export interface DetectionResult {
  found: boolean;
  difference: Difference | null;
  distance?: number; // 点击位置到差异区域中心的距离（用于提示）
}

class DifferenceDetectorClass {
  /**
   * 检测点击是否在差异区域内
   */
  detect(
    clickPos: ClickPosition,
    differences: Difference[],
    foundDifferences: string[]
  ): DetectionResult {
    // 过滤掉已经找到的差异
    const remainingDifferences = differences.filter(
      d => !foundDifferences.includes(d.id)
    );

    for (const diff of remainingDifferences) {
      const isInRegion = this.isPointInRegion(clickPos, diff.region);
      
      if (isInRegion) {
        return {
          found: true,
          difference: diff,
        };
      }
    }

    // 没有找到，计算最近的差异区域距离（用于提示）
    let minDistance = Infinity;
    for (const diff of remainingDifferences) {
      const distance = this.calculateDistanceToRegion(clickPos, diff.region);
      if (distance < minDistance) {
        minDistance = distance;
      }
    }

    return {
      found: false,
      difference: null,
      distance: minDistance,
    };
  }

  /**
   * 判断点是否在区域内
   */
  private isPointInRegion(
    clickPos: ClickPosition,
    region: Difference['region']
  ): boolean {
    const { x, y } = clickPos;

    if (region.shape === 'circle') {
      const { center_x, center_y, radius } = region;
      if (center_x === undefined || center_y === undefined || radius === undefined) {
        return false;
      }
      
      const dx = x - center_x;
      const dy = y - center_y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      return distance <= radius;
    }

    if (region.shape === 'rect') {
      const { x: rx, y: ry, width, height } = region;
      if (rx === undefined || ry === undefined || width === undefined || height === undefined) {
        return false;
      }
      
      return x >= rx && x <= rx + width && y >= ry && y <= ry + height;
    }

    if (region.shape === 'polygon') {
      // 多边形碰撞检测（射线法）
      return this.isPointInPolygon(clickPos, region);
    }

    return false;
  }

  /**
   * 判断点是否在多边形内（射线法）
   */
  private isPointInPolygon(
    clickPos: ClickPosition,
    region: Difference['region']
  ): boolean {
    // TODO: 实现多边形碰撞检测
    // 目前简化为使用包围盒
    return false;
  }

  /**
   * 计算点到区域的最近距离
   */
  private calculateDistanceToRegion(
    clickPos: ClickPosition,
    region: Difference['region']
  ): number {
    if (region.shape === 'circle') {
      const { center_x, center_y, radius } = region;
      if (center_x === undefined || center_y === undefined || radius === undefined) {
        return Infinity;
      }
      
      const dx = clickPos.x - center_x;
      const dy = clickPos.y - center_y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      // 返回到区域边缘的距离
      return Math.max(0, distance - radius);
    }

    if (region.shape === 'rect') {
      const { x: rx, y: ry, width, height } = region;
      if (rx === undefined || ry === undefined || width === undefined || height === undefined) {
        return Infinity;
      }
      
      // 找到矩形上最近的点
      const closestX = Math.max(rx, Math.min(clickPos.x, rx + width));
      const closestY = Math.max(ry, Math.min(clickPos.y, ry + height));
      
      const dx = clickPos.x - closestX;
      const dy = clickPos.y - closestY;
      
      return Math.sqrt(dx * dx + dy * dy);
    }

    return Infinity;
  }

  /**
   * 获取差异区域的显示圆圈（用于高亮提示）
   */
  getHighlightCircle(difference: Difference): { x: number; y: number; radius: number } | null {
    const region = difference.region;
    
    if (region.shape === 'circle' && region.center_x && region.center_y && region.radius) {
      return {
        x: region.center_x,
        y: region.center_y,
        radius: region.radius,
      };
    }

    if (region.shape === 'rect' && region.x && region.y && region.width && region.height) {
      return {
        x: region.x + region.width / 2,
        y: region.y + region.height / 2,
        radius: Math.sqrt(region.width * region.width + region.height * region.height) / 2,
      };
    }

    return null;
  }

  /**
   * 检查是否所有差异都已找到
   */
  allDifferencesFound(differences: Difference[], foundDifferences: string[]): boolean {
    return foundDifferences.length >= differences.length;
  }

  /**
   * 获取完成度（0-1）
   */
  getProgress(differences: Difference[], foundDifferences: string[]): number {
    if (differences.length === 0) return 0;
    return foundDifferences.length / differences.length;
  }
}

// 单例模式
export const DifferenceDetector = new DifferenceDetectorClass();
