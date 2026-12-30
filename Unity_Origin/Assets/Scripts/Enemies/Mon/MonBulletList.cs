using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class MonBulletList : MonoBehaviour
{
    public GameObject monbullet;
    [HideInInspector] public Transform onMonBulletPos;

    [HideInInspector] public List<GameObject> monBullets = new List<GameObject>();

    private void Awake()
    {
        for (int i = 0; i < transform.childCount; ++i)
            monBullets.Add(transform.GetChild(i).gameObject);
    }

    public void onBullet()
    {
        if (monBullets.Count == 0)
        {
            Instantiate(monbullet, onMonBulletPos.position, Quaternion.identity, transform);
            return;
        }

        monBullets[0].SetActive(true);
        monBullets.RemoveAt(0);
    }
}
